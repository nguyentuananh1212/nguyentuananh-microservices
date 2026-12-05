package com.example.orderservice.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.List;

public record CartRequest(
    @NotNull(message = "customerId không được để trống")
    @Positive(message = "customerId phải lớn hơn 0")
    Long customerId,

    List<@NotNull(message = "Item không được null") @Valid CartItemRequest> items
) {}
