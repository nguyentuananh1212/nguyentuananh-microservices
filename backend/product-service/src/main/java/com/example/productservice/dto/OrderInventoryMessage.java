package com.example.productservice.dto;

import java.util.List;

public record OrderInventoryMessage(
    String eventId,
    Long orderId,
    List<OrderItemQuantityMessage> items
) {}
