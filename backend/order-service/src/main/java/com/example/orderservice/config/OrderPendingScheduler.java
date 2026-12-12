package com.example.orderservice.config;

import com.example.orderservice.entity.Order;
import com.example.orderservice.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class OrderPendingScheduler {

    private static final Logger log = LoggerFactory.getLogger(OrderPendingScheduler.class);
    private final OrderRepository orderRepository;

    public OrderPendingScheduler(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Scheduled(fixedDelay = 300000)
    public void checkPendingOrders() {
        List<Order> pendingOrders = orderRepository.findByStatus("PENDING");
        if (!pendingOrders.isEmpty()) {
            log.info("OrderScheduler - Hiện có {} đơn hàng đang chờ xử lý/thanh toán (PENDING)", pendingOrders.size());
        }
    }
}
