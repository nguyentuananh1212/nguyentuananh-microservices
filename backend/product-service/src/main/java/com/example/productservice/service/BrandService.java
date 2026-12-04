package com.example.productservice.service;

import com.example.productservice.entity.Brand;
import com.example.productservice.repository.BrandRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BrandService {

    private final BrandRepository repository;

    public BrandService(BrandRepository repository) {
        this.repository = repository;
    }

    public List<Brand> getAll() {
        return repository.findAll();
    }

    public Optional<Brand> getById(Long id) {
        return repository.findById(id);
    }

    public Brand create(Brand brand) {
        brand.setId(null);
        return repository.save(brand);
    }

    public Optional<Brand> update(Long id, Brand updatedBrand) {
        return repository.findById(id).map(existing -> {
            existing.setName(updatedBrand.getName());
            existing.setDescription(updatedBrand.getDescription());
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
}
