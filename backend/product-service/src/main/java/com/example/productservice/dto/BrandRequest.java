package com.example.productservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BrandRequest(
    @NotBlank(message = "Tên thương hiệu không được để trống")
    @Size(max = 150, message = "Tên thương hiệu tối đa 150 ký tự")
    String name,

    @Size(max = 500, message = "Mô tả tối đa 500 ký tự")
    String description
) {}
