package com.example.orderservice.dto;

import java.time.LocalDateTime;

public record CustomerSummaryResponse(
    Long id,
    String fullName,
    String email,
    String phone,
    String address,
    String tier,
    LocalDateTime createdAt
) {}
