package com.example.orderservice.service;

import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class OrderService {

    private final OrderRepository repository;

    public OrderService(OrderRepository repository) {
        this.repository = repository;
    }

    public List<Order> getAll() {
        return repository.findAll();
    }

    public Optional<Order> getById(Long id) {
        return repository.findById(id);
    }

    public List<Order> getByCustomerId(Long customerId) {
        return repository.findByCustomerId(customerId);
    }

    public Order create(Order order) {
        if (order.getCustomerId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "customerId không được để trống");
        }
        order.setId(null);
        if (order.getOrderDate() == null) {
            order.setOrderDate(LocalDateTime.now());
        }
        if (order.getStatus() == null || order.getStatus().isBlank()) {
            order.setStatus("PENDING");
        }

        // Tự động tính tổng tiền nếu có danh sách items
        if (order.getItems() != null && !order.getItems().isEmpty()) {
            applyItemsAndCalculateTotal(order, order.getItems());
        } else if (order.getTotalAmount() == null) {
            order.setTotalAmount(BigDecimal.ZERO);
        }

        return repository.save(order);
    }

    public Optional<Order> update(Long id, Order updatedOrder) {
        return repository.findById(id).map(existing -> {
            if (updatedOrder.getCustomerId() != null) {
                existing.setCustomerId(updatedOrder.getCustomerId());
            }
            if (updatedOrder.getCustomerName() != null) {
                existing.setCustomerName(updatedOrder.getCustomerName());
            }
            if (updatedOrder.getStatus() != null && !updatedOrder.getStatus().isBlank()) {
                existing.setStatus(updatedOrder.getStatus());
            }
            if (updatedOrder.getItems() != null && !updatedOrder.getItems().isEmpty()) {
                applyItemsAndCalculateTotal(existing, updatedOrder.getItems());
            } else if (updatedOrder.getTotalAmount() != null) {
                existing.setTotalAmount(updatedOrder.getTotalAmount());
            }
            return repository.save(existing);
        });
    }

    private void applyItemsAndCalculateTotal(Order target, List<OrderItem> sourceItems) {
        List<OrderItem> newItems = List.copyOf(sourceItems);
        if (target.getItems() != sourceItems) {
            target.getItems().clear();
        }
        BigDecimal total = BigDecimal.ZERO;
        for (OrderItem item : newItems) {
            item.setId(null);
            item.setOrder(target);
            if (target.getItems() != sourceItems) {
                target.getItems().add(item);
            }
            if (item.getPrice() != null && item.getQuantity() != null) {
                total = total.add(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            }
        }
        target.setTotalAmount(total);
    }

    public boolean delete(Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return true;
        }
        return false;
    }
}
