package com.example.orderservice.dto;

import java.util.List;

public record OrderInventoryMessage(
    Long orderId,
    List<OrderItemQuantityMessage> items
) {}
