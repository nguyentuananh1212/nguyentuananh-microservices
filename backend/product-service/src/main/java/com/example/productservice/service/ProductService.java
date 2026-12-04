package com.example.productservice.service;

import com.example.productservice.entity.Brand;
import com.example.productservice.entity.Category;
import com.example.productservice.entity.Product;
import com.example.productservice.repository.BrandRepository;
import com.example.productservice.repository.CategoryRepository;
import com.example.productservice.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository repository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;

    public ProductService(
            ProductRepository repository,
            CategoryRepository categoryRepository,
            BrandRepository brandRepository) {
        this.repository = repository;
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
    }

    public List<Product> getAll() {
        return repository.findAll();
    }

    public Optional<Product> getById(Long id) {
        return repository.findById(id);
    }

    public Product create(Product product) {
        product.setId(null);
        resolveRelations(product, product);
        return repository.save(product);
    }

    public Optional<Product> update(Long id, Product updated) {
        return repository.findById(id).map(existing -> {
            existing.setName(updated.getName());
            existing.setPrice(updated.getPrice());
            existing.setQuantity(updated.getQuantity());
            existing.setDescription(updated.getDescription());
            resolveRelations(updated, existing);
            return repository.save(existing);
        });
    }

    private void resolveRelations(Product source, Product target) {
        if (source.getCategory() != null) {
            Long categoryId = source.getCategory().getId();
            if (categoryId == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category id không được để trống");
            }
            Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category không tồn tại: " + categoryId));
            target.setCategory(category);
        }
        if (source.getBrand() != null) {
            Long brandId = source.getBrand().getId();
            if (brandId == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Brand id không được để trống");
            }
            Brand brand = brandRepository.findById(brandId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Brand không tồn tại: " + brandId));
            target.setBrand(brand);
        }
    }

    public boolean delete(Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return true;
        }
        return false;
    }
}
