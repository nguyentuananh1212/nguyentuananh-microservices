package com.example.productservice.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ProductRequest(
    @NotBlank(message = "Tên sản phẩm không được để trống")
    @Size(max = 200, message = "Tên sản phẩm tối đa 200 ký tự")
    String name,

    @NotNull(message = "Giá không được để trống")
    @Positive(message = "Giá phải lớn hơn 0")
    BigDecimal price,

    @Min(value = 0, message = "Số lượng phải lớn hơn hoặc bằng 0")
    Integer quantity,

    @Size(max = 1000, message = "Mô tả tối đa 1000 ký tự")
    String description,

    Long categoryId,

    Long brandId,

    @Size(max = 500, message = "Đường dẫn hình ảnh tối đa 500 ký tự")
    String imageUrl
) {}
