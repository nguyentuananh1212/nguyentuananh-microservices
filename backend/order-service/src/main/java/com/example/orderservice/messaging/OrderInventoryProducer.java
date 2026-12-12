package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.OrderInventoryMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class OrderInventoryProducer {

    private static final Logger log = LoggerFactory.getLogger(OrderInventoryProducer.class);
    private final RabbitTemplate rabbitTemplate;

    public OrderInventoryProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendOrderCreated(OrderInventoryMessage message) {
        rabbitTemplate.convertAndSend(
            RabbitMQConfig.ORDER_EXCHANGE,
            RabbitMQConfig.ORDER_ROUTING_KEY,
            message
        );
        log.info("Order Producer - Đã gửi yêu cầu trừ tồn kho cho Order #{}, eventId={}", message.orderId(), message.eventId());
    }

    public void sendOrderCancelled(OrderInventoryMessage message) {
        rabbitTemplate.convertAndSend(
            RabbitMQConfig.ORDER_EXCHANGE,
            RabbitMQConfig.ORDER_CANCELLED_ROUTING_KEY,
            message
        );
        log.info("Order Producer - Đã gửi yêu cầu hoàn tồn kho cho Order #{}, eventId={}", message.orderId(), message.eventId());
    }
}
