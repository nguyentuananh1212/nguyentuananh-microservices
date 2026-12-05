package com.example.productservice.controller;

import com.example.productservice.dto.ProductImageRequest;
import com.example.productservice.dto.ProductImageResponse;
import com.example.productservice.service.ProductImageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/product-images")
public class ProductImageController {

    private final ProductImageService service;

    public ProductImageController(ProductImageService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProductImageResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProductImageResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @GetMapping("/product/{productId}")
    public List<ProductImageResponse> getByProductId(@PathVariable Long productId) {
        return service.getByProductId(productId);
    }

    @PostMapping
    public ResponseEntity<ProductImageResponse> create(@Valid @RequestBody ProductImageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public ProductImageResponse update(@PathVariable Long id, @Valid @RequestBody ProductImageRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
