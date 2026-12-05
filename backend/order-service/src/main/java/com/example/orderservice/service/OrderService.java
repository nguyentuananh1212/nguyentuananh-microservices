package com.example.orderservice.service;

import com.example.orderservice.client.ProductClient;
import com.example.orderservice.dto.OrderInventoryMessage;
import com.example.orderservice.dto.OrderItemQuantityMessage;
import com.example.orderservice.dto.OrderItemRequest;
import com.example.orderservice.dto.OrderItemResponse;
import com.example.orderservice.dto.OrderRequest;
import com.example.orderservice.dto.OrderResponse;
import com.example.orderservice.dto.OrderStatusRequest;
import com.example.orderservice.dto.ProductResponse;
import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.exception.BadRequestException;
import com.example.orderservice.exception.ResourceNotFoundException;
import com.example.orderservice.messaging.OrderInventoryProducer;
import com.example.orderservice.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository repository;
    private final ProductClient productClient;
    private final OrderInventoryProducer orderInventoryProducer;

    public OrderService(
            OrderRepository repository,
            ProductClient productClient,
            OrderInventoryProducer orderInventoryProducer) {
        this.repository = repository;
        this.productClient = productClient;
        this.orderInventoryProducer = orderInventoryProducer;
    }

    public ProductResponse getProduct(Long productId) {
        return productClient.getById(productId);
    }

    public List<OrderResponse> getAll() {
        return repository.findAll().stream()
            .map(this::toResponse)
            .toList();
    }

    public OrderResponse getById(Long id) {
        Order order = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
        return toResponse(order);
    }

    public List<OrderResponse> getByCustomerId(Long customerId) {
        return repository.findByCustomerId(customerId).stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        Order order = new Order();
        order.setCustomerId(request.customerId() != null ? request.customerId() : 1L);
        order.setCustomerName(
            request.customerName() != null && !request.customerName().isBlank()
                ? request.customerName().trim()
                : "Khách lẻ"
        );
        order.setOrderDate(LocalDateTime.now());
        order.setStatus("PENDING");

        BigDecimal totalAmount = BigDecimal.ZERO;
        for (OrderItemRequest itemReq : request.items()) {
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

        List<OrderItemQuantityMessage> inventoryItems = savedOrder.getItems().stream()
            .map(i -> new OrderItemQuantityMessage(i.getProductId(), i.getQuantity()))
            .toList();
        orderInventoryProducer.sendOrderCreated(new OrderInventoryMessage(savedOrder.getId(), inventoryItems));

        return toResponse(savedOrder);
    }

    @Transactional
    public OrderResponse update(Long id, OrderStatusRequest request) {
        Order existing = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
        existing.setStatus(request.status().trim());
        if (request.customerName() != null && !request.customerName().isBlank()) {
            existing.setCustomerName(request.customerName().trim());
        }
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id);
        }
        repository.deleteById(id);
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
