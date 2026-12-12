package com.example.customerservice.dto;

import java.time.LocalDateTime;

public record CustomerResponse(
    Long id,
    String fullName,
    String email,
    String phone,
    String address,
    String tier,
    LocalDateTime createdAt
) {
}
