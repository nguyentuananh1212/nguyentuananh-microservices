package com.example.productservice.dto;

public record ProductImageResponse(
    Long id,
    String imageUrl,
    Long productId,
    String productName
) {}
