package com.example.productservice.config;

import com.example.productservice.entity.Product;
import com.example.productservice.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class LowStockScheduler {

    private static final Logger log = LoggerFactory.getLogger(LowStockScheduler.class);
    private final ProductRepository productRepository;

    public LowStockScheduler(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Scheduled(fixedDelay = 300000)
    public void checkLowStockProducts() {
        List<Product> lowStock = productRepository.findAll().stream()
            .filter(p -> p.getQuantity() == null || p.getQuantity() <= 5)
            .toList();
        if (!lowStock.isEmpty()) {
            lowStock.forEach(p ->
                log.warn("Cảnh báo tồn kho thấp: Sản phẩm #{} ({}) chỉ còn {} cái", p.getId(), p.getName(), p.getQuantity())
            );
        } else {
            log.info("Kiểm tra tồn kho định kỳ: tất cả sản phẩm đều đủ hàng.");
        }
    }
}
