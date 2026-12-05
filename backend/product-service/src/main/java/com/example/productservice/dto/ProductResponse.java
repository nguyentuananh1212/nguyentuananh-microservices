package com.example.productservice.dto;

import java.math.BigDecimal;

public record ProductResponse(
    Long id,
    String name,
    BigDecimal price,
    Integer quantity,
    String description,
    Long categoryId,
    String categoryName,
    Long brandId,
    String brandName,
    String imageUrl
) {}
