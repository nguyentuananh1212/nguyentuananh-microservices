package com.example.productservice.service;

import com.example.productservice.entity.Product;
import com.example.productservice.entity.ProductImage;
import com.example.productservice.repository.ProductImageRepository;
import com.example.productservice.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class ProductImageService {

    private final ProductImageRepository repository;
    private final ProductRepository productRepository;

    public ProductImageService(ProductImageRepository repository, ProductRepository productRepository) {
        this.repository = repository;
        this.productRepository = productRepository;
    }

    public List<ProductImage> getAll() {
        return repository.findAll();
    }

    public Optional<ProductImage> getById(Long id) {
        return repository.findById(id);
    }

    public List<ProductImage> getByProductId(Long productId) {
        return repository.findByProductId(productId);
    }

    public ProductImage create(ProductImage productImage) {
        productImage.setId(null);
        productImage.setProduct(resolveProduct(productImage));
        return repository.save(productImage);
    }

    public Optional<ProductImage> update(Long id, ProductImage updated) {
        return repository.findById(id).map(existing -> {
            existing.setImageUrl(updated.getImageUrl());
            existing.setProduct(resolveProduct(updated));
            return repository.save(existing);
        });
    }

    public boolean delete(Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return true;
        }
        return false;
    }

    private Product resolveProduct(ProductImage productImage) {
        if (productImage.getProduct() == null || productImage.getProduct().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product id không được để trống");
        }
        Long productId = productImage.getProduct().getId();
        return productRepository.findById(productId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product không tồn tại: " + productId));
    }
}
