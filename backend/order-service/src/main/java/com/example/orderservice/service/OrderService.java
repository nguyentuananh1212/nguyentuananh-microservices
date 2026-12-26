package com.example.orderservice.service;

import com.example.orderservice.client.CustomerClient;
import com.example.orderservice.client.ProductClient;
import com.example.orderservice.dto.CustomerSummaryResponse;
import com.example.orderservice.dto.OrderInventoryMessage;
import com.example.orderservice.dto.OrderItemQuantityMessage;
import com.example.orderservice.dto.OrderItemRequest;
import com.example.orderservice.dto.OrderItemResponse;
import com.example.orderservice.dto.OrderRequest;
import com.example.orderservice.dto.OrderResponse;
import com.example.orderservice.dto.OrderStatusRequest;
import com.example.orderservice.dto.PageResponse;
import com.example.orderservice.dto.ProductResponse;
import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.exception.BadRequestException;
import com.example.orderservice.exception.ResourceNotFoundException;
import com.example.orderservice.messaging.OrderInventoryProducer;
import com.example.orderservice.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository repository;
    private final ProductClient productClient;
    private final CustomerClient customerClient;
    private final OrderInventoryProducer orderInventoryProducer;

    public OrderService(
            OrderRepository repository,
            ProductClient productClient,
            CustomerClient customerClient,
            OrderInventoryProducer orderInventoryProducer) {
        this.repository = repository;
        this.productClient = productClient;
        this.customerClient = customerClient;
        this.orderInventoryProducer = orderInventoryProducer;
    }

    public ProductResponse getProduct(Long productId) {
        return productClient.getById(productId);
    }

    public List<OrderResponse> getAll() {
        log.info("Lấy danh sách toàn bộ đơn hàng");
        return repository.findAll(Sort.by(Sort.Direction.DESC, "id")).stream()
            .map(this::toResponse)
            .toList();
    }

    public PageResponse<OrderResponse> search(String keyword, String status, Long customerId, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<Order> result = repository.searchOrders(
            keyword != null ? keyword.trim() : null,
            status != null ? status.trim().toUpperCase() : null,
            customerId,
            PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"))
        );
        List<OrderResponse> content = result.getContent().stream().map(this::toResponse).toList();
        return new PageResponse<>(content, result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    public OrderResponse getById(Long id) {
        Order order = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
        return toResponse(order);
    }

    public List<OrderResponse> getByCustomerId(Long customerId) {
        return repository.findByCustomerIdOrderByIdDesc(customerId).stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        Long customerId = request.customerId() != null ? request.customerId() : 1L;
        // Lấy thông tin khách hàng từ Customer Service
        CustomerSummaryResponse customer = customerClient.getById(customerId);
        if (customer == null || customer.id() == null) {
            throw new ResourceNotFoundException("Không tìm thấy khách hàng: " + customerId);
        }

        Order order = new Order();
        order.setCustomerId(customer.id());
        order.setCustomerName(
            request.customerName() != null && !request.customerName().isBlank()
                ? request.customerName().trim()
                : customer.fullName()
        );
        order.setOrderDate(LocalDateTime.now());
        order.setStatus("PENDING");

        BigDecimal totalAmount = BigDecimal.ZERO;
        for (OrderItemRequest itemReq : request.items()) {
            // Lấy thông tin sản phẩm từ Product Service
            ProductResponse product = productClient.getById(itemReq.productId());
            if (product == null || product.price() == null) {
                throw new BadRequestException("Dữ liệu sản phẩm không hợp lệ: " + itemReq.productId());
            }
            if (product.quantity() != null && product.quantity() < itemReq.quantity()) {
                throw new BadRequestException(
                    "Sản phẩm '" + product.name() + "' chỉ còn " + product.quantity() + " trong kho"
                );
            }

            BigDecimal amount = product.price().multiply(BigDecimal.valueOf(itemReq.quantity()));
            totalAmount = totalAmount.add(amount);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProductId(product.id());
            orderItem.setProductName(product.name());
            orderItem.setQuantity(itemReq.quantity());
            orderItem.setPrice(product.price());
            order.getItems().add(orderItem);
        }

        order.setTotalAmount(totalAmount);
        Order savedOrder = repository.save(order);
        log.info("Đã tạo Order #{} cho customerId={}, totalAmount={}", savedOrder.getId(), savedOrder.getCustomerId(), savedOrder.getTotalAmount());

        List<OrderItemQuantityMessage> inventoryItems = savedOrder.getItems().stream()
            .map(i -> new OrderItemQuantityMessage(i.getProductId(), i.getQuantity()))
            .toList();
        orderInventoryProducer.sendOrderCreated(
            new OrderInventoryMessage(UUID.randomUUID().toString(), savedOrder.getId(), inventoryItems)
        );

        return toResponse(savedOrder);
    }

    @Transactional
    public OrderResponse update(Long id, OrderStatusRequest request) {
        Order existing = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
        if ("COMPLETED".equalsIgnoreCase(existing.getStatus())) {
            throw new BadRequestException("Không thể sửa đơn hàng đã hoàn thành (COMPLETED)");
        }
        String newStatus = request.status().trim().toUpperCase();
        String oldStatus = existing.getStatus();
        existing.setStatus(newStatus);
        if (request.customerName() != null && !request.customerName().isBlank()) {
            existing.setCustomerName(request.customerName().trim());
        }
        Order saved = repository.save(existing);
        log.info("Cập nhật Order #{} trạng thái {} -> {}", saved.getId(), oldStatus, newStatus);

        if ("CANCELLED".equalsIgnoreCase(newStatus) && !"CANCELLED".equalsIgnoreCase(oldStatus)) {
            publishRestoreInventory(saved);
        }
        return toResponse(saved);
    }

    @Transactional
    public OrderResponse cancelOrder(Long id) {
        Order existing = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
        if ("COMPLETED".equalsIgnoreCase(existing.getStatus())) {
            throw new BadRequestException("Không thể hủy đơn hàng đã hoàn thành");
        }
        if ("CANCELLED".equalsIgnoreCase(existing.getStatus())) {
            throw new BadRequestException("Đơn hàng #" + id + " đã ở trạng thái hủy trước đó");
        }

        existing.setStatus("CANCELLED");
        Order saved = repository.save(existing);
        log.info("Đã hủy đơn hàng Order #{}", saved.getId());
        publishRestoreInventory(saved);
        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        Order existing = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
        if ("COMPLETED".equalsIgnoreCase(existing.getStatus())) {
            throw new BadRequestException("Không thể xóa đơn hàng đã hoàn thành (COMPLETED)");
        }
        repository.delete(existing);
        log.info("Đã xóa đơn hàng Order #{}", id);
    }

    private void publishRestoreInventory(Order order) {
        if (order.getItems() == null || order.getItems().isEmpty()) {
            return;
        }
        List<OrderItemQuantityMessage> restoreItems = order.getItems().stream()
            .map(i -> new OrderItemQuantityMessage(i.getProductId(), i.getQuantity()))
            .toList();
        orderInventoryProducer.sendOrderCancelled(
            new OrderInventoryMessage(UUID.randomUUID().toString(), order.getId(), restoreItems)
        );
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems().stream()
            .map(i -> new OrderItemResponse(
                i.getId(),
                i.getProductId(),
                i.getProductName(),
                i.getQuantity(),
                i.getPrice()
            ))
            .toList();
        return new OrderResponse(
            order.getId(),
            order.getCustomerId(),
            order.getCustomerName(),
            order.getOrderDate(),
            order.getStatus(),
            order.getTotalAmount(),
            itemResponses
        );
    }
}
