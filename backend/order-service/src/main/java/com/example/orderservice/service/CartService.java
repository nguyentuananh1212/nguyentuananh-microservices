package com.example.orderservice.service;

import com.example.orderservice.entity.Cart;
import com.example.orderservice.entity.CartItem;
import com.example.orderservice.repository.CartRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class CartService {

    private final CartRepository repository;

    public CartService(CartRepository repository) {
        this.repository = repository;
    }

    public List<Cart> getAll() {
        return repository.findAll();
    }

    public Optional<Cart> getById(Long id) {
        return repository.findById(id);
    }

    public Optional<Cart> getByCustomerId(Long customerId) {
        return repository.findByCustomerId(customerId);
    }

    public Cart create(Cart cart) {
        if (cart.getCustomerId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "customerId không được để trống");
        }
        cart.setId(null);
        if (cart.getCreatedAt() == null) {
            cart.setCreatedAt(LocalDateTime.now());
        }
        if (cart.getItems() != null) {
            for (CartItem item : cart.getItems()) {
                item.setId(null);
                item.setCart(cart);
            }
        }
        return repository.save(cart);
    }

    public Optional<Cart> update(Long id, Cart updatedCart) {
        return repository.findById(id).map(existing -> {
            if (updatedCart.getCustomerId() != null) {
                existing.setCustomerId(updatedCart.getCustomerId());
            }
            if (updatedCart.getItems() != null && !updatedCart.getItems().isEmpty()) {
                existing.getItems().clear();
                for (CartItem item : updatedCart.getItems()) {
                    item.setId(null);
                    item.setCart(existing);
                    existing.getItems().add(item);
                }
            }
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
