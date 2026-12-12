package com.example.paymentservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record OrderSummaryResponse(
    Long id,
    Long customerId,
    String customerName,
    LocalDateTime orderDate,
    String status,
    BigDecimal totalAmount
) {
}
