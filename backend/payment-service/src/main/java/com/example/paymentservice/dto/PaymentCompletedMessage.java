package com.example.paymentservice.dto;

import java.math.BigDecimal;

public record PaymentCompletedMessage(
    String eventId,
    Long orderId,
    Long paymentId,
    String status,
    BigDecimal amount,
    String method
) {
}
