package com.example.paymentservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(
    Long id,
    Long orderId,
    Long customerId,
    BigDecimal amount,
    String method,
    String status,
    String transactionCode,
    String note,
    LocalDateTime paidAt
) {
}
