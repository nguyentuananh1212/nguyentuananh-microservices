package com.example.orderservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
    Long id,
    Long customerId,
    String customerName,
    LocalDateTime orderDate,
    String status,
    BigDecimal totalAmount,
    List<OrderItemResponse> items
) {}
