package com.example.customerservice.service;

import com.example.customerservice.dto.CustomerRequest;
import com.example.customerservice.dto.CustomerResponse;
import com.example.customerservice.dto.PageResponse;
import com.example.customerservice.entity.Customer;
import com.example.customerservice.exception.BadRequestException;
import com.example.customerservice.exception.ResourceNotFoundException;
import com.example.customerservice.repository.CustomerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {

    private static final Logger log = LoggerFactory.getLogger(CustomerService.class);
    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<CustomerResponse> findAll() {
        log.info("Lấy danh sách toàn bộ khách hàng");
        return customerRepository.findAll(Sort.by(Sort.Direction.DESC, "id"))
            .stream()
            .map(this::toResponse)
            .toList();
    }

    public PageResponse<CustomerResponse> search(String keyword, String tier, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<Customer> result = customerRepository.searchCustomers(
            keyword != null ? keyword.trim() : null,
            tier != null ? tier.trim().toUpperCase() : null,
            PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"))
        );
        List<CustomerResponse> content = result.getContent().stream().map(this::toResponse).toList();
        log.info("Tìm kiếm khách hàng keyword={}, tier={}, page={}, total={}", keyword, tier, safePage, result.getTotalElements());
        return new PageResponse<>(content, result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    public CustomerResponse findById(Long id) {
        Customer customer = customerRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng có ID: " + id));
        return toResponse(customer);
    }

    @Transactional
    public CustomerResponse create(CustomerRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (customerRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("Email khách hàng đã được sử dụng: " + normalizedEmail);
        }

        Customer customer = new Customer();
        applyRequest(customer, request, normalizedEmail);
        Customer saved = customerRepository.save(customer);
        log.info("Tạo mới khách hàng ID={}, email={}", saved.getId(), saved.getEmail());
        return toResponse(saved);
    }

    @Transactional
    public CustomerResponse update(Long id, CustomerRequest request) {
        Customer customer = customerRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng có ID: " + id));

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (customerRepository.existsByEmailIgnoreCaseAndIdNot(normalizedEmail, id)) {
            throw new BadRequestException("Email đã thuộc về khách hàng khác: " + normalizedEmail);
        }

        applyRequest(customer, request, normalizedEmail);
        Customer saved = customerRepository.save(customer);
        log.info("Cập nhật khách hàng ID={}", saved.getId());
        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        if (!customerRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy khách hàng có ID: " + id);
        }
        customerRepository.deleteById(id);
        log.info("Đã xóa khách hàng ID={}", id);
    }

    private void applyRequest(Customer customer, CustomerRequest request, String normalizedEmail) {
        customer.setFullName(request.getFullName().trim());
        customer.setEmail(normalizedEmail);
        customer.setPhone(request.getPhone().trim());
        customer.setAddress(request.getAddress().trim());
        String rawTier = request.getTier();
        if (rawTier == null || rawTier.isBlank()) {
            customer.setTier("STANDARD");
        } else {
            String normalizedTier = rawTier.trim().toUpperCase();
            if (!normalizedTier.equals("STANDARD") && !normalizedTier.equals("VIP")) {
                throw new BadRequestException("Hạng khách hàng chỉ nhận STANDARD hoặc VIP");
            }
            customer.setTier(normalizedTier);
        }
    }

    private CustomerResponse toResponse(Customer customer) {
        return new CustomerResponse(
            customer.getId(),
            customer.getFullName(),
            customer.getEmail(),
            customer.getPhone(),
            customer.getAddress(),
            customer.getTier(),
            customer.getCreatedAt()
        );
    }
}
