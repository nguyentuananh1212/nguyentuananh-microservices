package com.example.customerservice.config;

import com.example.customerservice.entity.Customer;
import com.example.customerservice.repository.CustomerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private final CustomerRepository customerRepository;

    public DataSeeder(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Override
    public void run(String... args) {
        if (customerRepository.count() > 0) {
            return;
        }

        List<Customer> samples = List.of(
            buildCustomer("Nguyễn Tuấn Anh", "tuananh.nguyen@example.com", "0901234567", "Quận 1, TP. Hồ Chí Minh", "VIP"),
            buildCustomer("Trần Minh Khôi", "minhkhoi.tran@example.com", "0912345678", "Quận 3, TP. Hồ Chí Minh", "STANDARD"),
            buildCustomer("Lê Thị Thu Hà", "thuha.le@example.com", "0923456789", "Thành phố Thủ Đức, TP. HCM", "VIP"),
            buildCustomer("Phạm Hoàng Nam", "hoangnam.pham@example.com", "0934567890", "Quận Hải Châu, Đà Nẵng", "STANDARD"),
            buildCustomer("Võ Ngọc Bảo Trâm", "baotram.vo@example.com", "0945678901", "Quận Cầu Giấy, Hà Nội", "STANDARD")
        );

        customerRepository.saveAll(samples);
        log.info("Đã khởi tạo {} khách hàng mẫu vào customer_db", samples.size());
    }

    private Customer buildCustomer(String fullName, String email, String phone, String address, String tier) {
        Customer customer = new Customer();
        customer.setFullName(fullName);
        customer.setEmail(email);
        customer.setPhone(phone);
        customer.setAddress(address);
        customer.setTier(tier);
        return customer;
    }
}
