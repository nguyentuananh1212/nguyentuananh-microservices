package com.example.productservice.dto;

public record OrderItemQuantityMessage(
    Long productId,
    Integer quantity
) {}
