package com.example.orderservice.dto;

public record OrderItemQuantityMessage(
    Long productId,
    Integer quantity
) {}
