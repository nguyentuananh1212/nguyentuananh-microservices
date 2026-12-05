package com.example.productservice.service;

import com.example.productservice.dto.ProductImageRequest;
import com.example.productservice.dto.ProductImageResponse;
import com.example.productservice.entity.Product;
import com.example.productservice.entity.ProductImage;
import com.example.productservice.exception.BadRequestException;
import com.example.productservice.exception.ResourceNotFoundException;
import com.example.productservice.repository.ProductImageRepository;
import com.example.productservice.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductImageService {

    private final ProductImageRepository repository;
    private final ProductRepository productRepository;

    public ProductImageService(ProductImageRepository repository, ProductRepository productRepository) {
        this.repository = repository;
        this.productRepository = productRepository;
    }

    public List<ProductImageResponse> getAll() {
        return repository.findAll().stream()
            .map(this::toResponse)
            .toList();
    }

    public ProductImageResponse getById(Long id) {
        ProductImage image = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hình ảnh: " + id));
        return toResponse(image);
    }

    public List<ProductImageResponse> getByProductId(Long productId) {
        return repository.findByProductId(productId).stream()
            .map(this::toResponse)
            .toList();
    }

    public ProductImageResponse create(ProductImageRequest request) {
        Product product = resolveProduct(request.productId());
        ProductImage productImage = new ProductImage();
        productImage.setImageUrl(request.imageUrl().trim());
        productImage.setProduct(product);
        return toResponse(repository.save(productImage));
    }

    public ProductImageResponse update(Long id, ProductImageRequest request) {
        ProductImage existing = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hình ảnh: " + id));
        existing.setImageUrl(request.imageUrl().trim());
        existing.setProduct(resolveProduct(request.productId()));
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy hình ảnh: " + id);
        }
        repository.deleteById(id);
    }

    private Product resolveProduct(Long productId) {
        return productRepository.findById(productId)
            .orElseThrow(() -> new BadRequestException("Product không tồn tại: " + productId));
    }

    private ProductImageResponse toResponse(ProductImage image) {
        return new ProductImageResponse(
            image.getId(),
            image.getImageUrl(),
            image.getProduct() != null ? image.getProduct().getId() : null,
            image.getProduct() != null ? image.getProduct().getName() : null
        );
    }
}
