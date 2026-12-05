package com.example.orderservice.service;

import com.example.orderservice.dto.CartItemRequest;
import com.example.orderservice.dto.CartItemResponse;
import com.example.orderservice.dto.CartRequest;
import com.example.orderservice.dto.CartResponse;
import com.example.orderservice.entity.Cart;
import com.example.orderservice.entity.CartItem;
import com.example.orderservice.exception.ResourceNotFoundException;
import com.example.orderservice.repository.CartRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CartService {

    private final CartRepository repository;

    public CartService(CartRepository repository) {
        this.repository = repository;
    }

    public List<CartResponse> getAll() {
        return repository.findAll().stream()
            .map(this::toResponse)
            .toList();
    }

    public CartResponse getById(Long id) {
        Cart cart = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giỏ hàng: " + id));
        return toResponse(cart);
    }

    public CartResponse getByCustomerId(Long customerId) {
        Cart cart = repository.findByCustomerId(customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giỏ hàng của khách: " + customerId));
        return toResponse(cart);
    }

    @Transactional
    public CartResponse create(CartRequest request) {
        Cart cart = new Cart();
        cart.setCustomerId(request.customerId());
        cart.setCreatedAt(LocalDateTime.now());
        if (request.items() != null) {
            for (CartItemRequest itemReq : request.items()) {
                cart.getItems().add(toEntityItem(cart, itemReq));
            }
        }
        return toResponse(repository.save(cart));
    }

    @Transactional
    public CartResponse update(Long id, CartRequest request) {
        Cart existing = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giỏ hàng: " + id));
        existing.setCustomerId(request.customerId());
        if (request.items() != null) {
            existing.getItems().clear();
            for (CartItemRequest itemReq : request.items()) {
                existing.getItems().add(toEntityItem(existing, itemReq));
            }
        }
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy giỏ hàng: " + id);
        }
        repository.deleteById(id);
    }

    private CartItem toEntityItem(Cart cart, CartItemRequest req) {
        CartItem item = new CartItem();
        item.setCart(cart);
        item.setProductId(req.productId());
        item.setQuantity(req.quantity());
        item.setPrice(req.price());
        return item;
    }

    private CartResponse toResponse(Cart cart) {
        List<CartItemResponse> itemResponses = cart.getItems().stream()
            .map(i -> new CartItemResponse(i.getId(), i.getProductId(), i.getQuantity(), i.getPrice()))
            .toList();
        return new CartResponse(cart.getId(), cart.getCustomerId(), cart.getCreatedAt(), itemResponses);
    }
}
