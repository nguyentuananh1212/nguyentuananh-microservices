package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.OrderInventoryMessage;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class OrderInventoryProducer {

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
        System.out.println("Order Producer - Đã gửi yêu cầu trừ tồn kho cho Order #" + message.orderId());
    }
}
