package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.OrderInventoryMessage;
import com.example.orderservice.dto.OrderItemQuantityMessage;
import com.example.orderservice.dto.PaymentCompletedMessage;
import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.ProcessedEvent;
import com.example.orderservice.repository.OrderRepository;
import com.example.orderservice.repository.ProcessedEventRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Component
public class PaymentConsumer {

    private static final Logger log = LoggerFactory.getLogger(PaymentConsumer.class);

    private final OrderRepository orderRepository;
    private final ProcessedEventRepository processedEventRepository;
    private final OrderInventoryProducer orderInventoryProducer;

    public PaymentConsumer(
        OrderRepository orderRepository,
        ProcessedEventRepository processedEventRepository,
        OrderInventoryProducer orderInventoryProducer
    ) {
        this.orderRepository = orderRepository;
        this.processedEventRepository = processedEventRepository;
        this.orderInventoryProducer = orderInventoryProducer;
    }

    @RabbitListener(queues = RabbitMQConfig.ORDER_PAYMENT_QUEUE)
    @Transactional
    public void handlePaymentEvent(PaymentCompletedMessage message) {
        if (message == null || message.orderId() == null) {
            log.warn("PaymentConsumer - Nhận message thanh toán không hợp lệ");
            return;
        }

        String eventKey = message.eventId() != null && !message.eventId().isBlank()
            ? message.eventId()
            : "PAYMENT:" + message.paymentId() + ":" + message.status();

        if (processedEventRepository.existsByEventId(eventKey)) {
            log.warn("Idempotency - Bỏ qua sự kiện thanh toán trùng eventId={}", eventKey);
            return;
        }

        Order order = orderRepository.findById(message.orderId()).orElse(null);
        if (order == null) {
            log.warn("PaymentConsumer - Không tìm thấy đơn hàng #{}", message.orderId());
            return;
        }

        if ("PAID".equalsIgnoreCase(message.status())) {
            order.setStatus("CONFIRMED");
            orderRepository.save(order);
            log.info("PaymentConsumer - Đã cập nhật Order #{} -> CONFIRMED sau thanh toán {}", order.getId(), message.paymentId());
        } else if ("REFUNDED".equalsIgnoreCase(message.status())) {
            if (!"CANCELLED".equalsIgnoreCase(order.getStatus())) {
                order.setStatus("CANCELLED");
                orderRepository.save(order);
                List<OrderItemQuantityMessage> restoreItems = order.getItems().stream()
                    .map(i -> new OrderItemQuantityMessage(i.getProductId(), i.getQuantity()))
                    .toList();
                orderInventoryProducer.sendOrderCancelled(
                    new OrderInventoryMessage(UUID.randomUUID().toString(), order.getId(), restoreItems)
                );
                log.info("PaymentConsumer - Hoàn tiền nên hủy Order #{} và hoàn tồn kho", order.getId());
            }
        }

        processedEventRepository.save(new ProcessedEvent(eventKey, "PAYMENT_" + message.status()));
    }
}
