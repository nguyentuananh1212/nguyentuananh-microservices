package com.example.orderservice.dto;

import jakarta.validation.constraints.NotBlank;

public record EmailMessage(
    @NotBlank(message = "Email người nhận không được để trống")
    String to,

    @NotBlank(message = "Tiêu đề không được để trống")
    String subject,

    @NotBlank(message = "Nội dung không được để trống")
    String content
) {}
