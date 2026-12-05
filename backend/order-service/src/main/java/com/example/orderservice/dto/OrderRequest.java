package com.example.orderservice.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record OrderRequest(
    Long customerId,

    String customerName,

    @NotEmpty(message = "Đơn hàng phải có sản phẩm")
    List<@NotNull(message = "Sản phẩm không được null") @Valid OrderItemRequest> items
) {}
