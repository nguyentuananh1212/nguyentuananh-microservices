package com.example.productservice.service;

import com.example.productservice.dto.ProductRequest;
import com.example.productservice.dto.ProductResponse;
import com.example.productservice.entity.Brand;
import com.example.productservice.entity.Category;
import com.example.productservice.entity.Product;
import com.example.productservice.entity.ProductImage;
import com.example.productservice.exception.BadRequestException;
import com.example.productservice.exception.ResourceNotFoundException;
import com.example.productservice.repository.BrandRepository;
import com.example.productservice.repository.CategoryRepository;
import com.example.productservice.repository.ProductImageRepository;
import com.example.productservice.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository repository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductImageRepository productImageRepository;

    public ProductService(
            ProductRepository repository,
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            ProductImageRepository productImageRepository) {
        this.repository = repository;
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.productImageRepository = productImageRepository;
    }

    public List<ProductResponse> getAll() {
        return repository.findAll().stream()
            .map(this::toResponse)
            .toList();
    }

    public ProductResponse getById(Long id) {
        Product product = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id));
        return toResponse(product);
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        Product product = new Product();
        applyRequest(request, product);
        Product saved = repository.save(product);
        saveOrUpdatePrimaryImage(saved, request.imageUrl());
        return toResponse(saved);
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product existing = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id));
        applyRequest(request, existing);
        Product saved = repository.save(existing);
        if (request.imageUrl() != null) {
            saveOrUpdatePrimaryImage(saved, request.imageUrl());
        }
        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id);
        }
        List<ProductImage> images = productImageRepository.findByProductId(id);
        if (!images.isEmpty()) {
            productImageRepository.deleteAll(images);
        }
        repository.deleteById(id);
    }

    private void applyRequest(ProductRequest request, Product target) {
        target.setName(request.name().trim());
        target.setPrice(request.price());
        target.setQuantity(request.quantity() != null ? request.quantity() : 0);
        target.setDescription(request.description());

        if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new BadRequestException("Category không tồn tại: " + request.categoryId()));
            target.setCategory(category);
        } else {
            target.setCategory(null);
        }

        if (request.brandId() != null) {
            Brand brand = brandRepository.findById(request.brandId())
                .orElseThrow(() -> new BadRequestException("Brand không tồn tại: " + request.brandId()));
            target.setBrand(brand);
        } else {
            target.setBrand(null);
        }
    }

    private void saveOrUpdatePrimaryImage(Product product, String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) {
            return;
        }
        List<ProductImage> images = productImageRepository.findByProductId(product.getId());
        ProductImage primary = images.isEmpty() ? new ProductImage() : images.get(0);
        primary.setProduct(product);
        primary.setImageUrl(imageUrl.trim());
        productImageRepository.save(primary);
    }

    private ProductResponse toResponse(Product product) {
        List<ProductImage> images = productImageRepository.findByProductId(product.getId());
        String primaryImageUrl = images.isEmpty() ? null : images.get(0).getImageUrl();
        return new ProductResponse(
            product.getId(),
            product.getName(),
            product.getPrice(),
            product.getQuantity(),
            product.getDescription(),
            product.getCategory() != null ? product.getCategory().getId() : null,
            product.getCategory() != null ? product.getCategory().getName() : null,
            product.getBrand() != null ? product.getBrand().getId() : null,
            product.getBrand() != null ? product.getBrand().getName() : null,
            primaryImageUrl
        );
    }
}
