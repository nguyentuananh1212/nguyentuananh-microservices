package com.example.productservice.service;

import com.example.productservice.dto.BrandRequest;
import com.example.productservice.dto.BrandResponse;
import com.example.productservice.entity.Brand;
import com.example.productservice.exception.ResourceNotFoundException;
import com.example.productservice.repository.BrandRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BrandService {

    private final BrandRepository repository;

    public BrandService(BrandRepository repository) {
        this.repository = repository;
    }

    public List<BrandResponse> getAll() {
        return repository.findAll().stream()
            .map(this::toResponse)
            .toList();
    }

    public BrandResponse getById(Long id) {
        Brand brand = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thương hiệu: " + id));
        return toResponse(brand);
    }

    public BrandResponse create(BrandRequest request) {
        Brand brand = new Brand();
        brand.setName(request.name().trim());
        brand.setDescription(request.description());
        return toResponse(repository.save(brand));
    }

    public BrandResponse update(Long id, BrandRequest request) {
        Brand existing = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thương hiệu: " + id));
        existing.setName(request.name().trim());
        existing.setDescription(request.description());
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy thương hiệu: " + id);
        }
        repository.deleteById(id);
    }

    private BrandResponse toResponse(Brand brand) {
        return new BrandResponse(brand.getId(), brand.getName(), brand.getDescription());
    }
}
