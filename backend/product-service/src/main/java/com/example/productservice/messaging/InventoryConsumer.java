package com.example.productservice.messaging;

import com.example.productservice.config.RabbitMQConfig;
import com.example.productservice.dto.OrderInventoryMessage;
import com.example.productservice.dto.OrderItemQuantityMessage;
import com.example.productservice.entity.ProcessedEvent;
import com.example.productservice.entity.Product;
import com.example.productservice.repository.ProcessedEventRepository;
import com.example.productservice.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class InventoryConsumer {

    private static final Logger log = LoggerFactory.getLogger(InventoryConsumer.class);

    private final ProductRepository productRepository;
    private final ProcessedEventRepository processedEventRepository;

    public InventoryConsumer(
        ProductRepository productRepository,
        ProcessedEventRepository processedEventRepository
    ) {
        this.productRepository = productRepository;
        this.processedEventRepository = processedEventRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.INVENTORY_QUEUE)
    @Transactional
    public void handleOrderCreated(OrderInventoryMessage message) {
        if (message == null || message.orderId() == null || message.items() == null || message.items().isEmpty()) {
            log.error("Inventory Consumer - Message không hợp lệ (thiếu thông tin đơn hàng)");
            throw new AmqpRejectAndDontRequeueException("Message đơn hàng không hợp lệ");
        }

        String eventKey = message.eventId() != null && !message.eventId().isBlank()
            ? message.eventId()
            : "ORDER_CREATED:" + message.orderId();

        if (processedEventRepository.existsByEventId(eventKey)) {
            log.warn("Idempotency - Bỏ qua message trừ kho trùng eventId={}", eventKey);
            return;
        }

        log.info("Inventory Consumer - Trừ tồn kho cho Order #{}, eventId={}", message.orderId(), eventKey);

        for (OrderItemQuantityMessage item : message.items()) {
            if (item == null || item.productId() == null || item.productId() <= 0
                    || item.quantity() == null || item.quantity() <= 0) {
                throw new AmqpRejectAndDontRequeueException("Dữ liệu sản phẩm hoặc số lượng không hợp lệ");
            }

            Product product = productRepository.findById(item.productId())
                .orElseThrow(() -> new AmqpRejectAndDontRequeueException(
                    "Không tìm thấy sản phẩm: " + item.productId()
                ));

            int currentQty = product.getQuantity() != null ? product.getQuantity() : 0;
            if (currentQty < item.quantity()) {
                log.warn("Inventory Consumer - Không đủ tồn kho cho sản phẩm #{}", item.productId());
                throw new AmqpRejectAndDontRequeueException(
                    "Sản phẩm #" + item.productId() + " không đủ tồn kho"
                );
            }

            product.setQuantity(currentQty - item.quantity());
            productRepository.save(product);
            log.info("Đã trừ {} sản phẩm #{} (tồn mới: {})", item.quantity(), item.productId(), product.getQuantity());
        }

        processedEventRepository.save(new ProcessedEvent(eventKey, "ORDER_CREATED"));
    }

    @RabbitListener(queues = RabbitMQConfig.INVENTORY_RESTORE_QUEUE)
    @Transactional
    public void handleOrderCancelled(OrderInventoryMessage message) {
        if (message == null || message.orderId() == null || message.items() == null || message.items().isEmpty()) {
            log.warn("Inventory Consumer - Message hủy đơn không hợp lệ");
            return;
        }

        String eventKey = message.eventId() != null && !message.eventId().isBlank()
            ? message.eventId()
            : "ORDER_CANCELLED:" + message.orderId();

        if (processedEventRepository.existsByEventId(eventKey)) {
            log.warn("Idempotency - Bỏ qua message hoàn tồn kho trùng eventId={}", eventKey);
            return;
        }

        log.info("Inventory Consumer - Hoàn lại tồn kho do hủy Order #{}, eventId={}", message.orderId(), eventKey);

        for (OrderItemQuantityMessage item : message.items()) {
            if (item == null || item.productId() == null || item.quantity() == null || item.quantity() <= 0) {
                continue;
            }

            productRepository.findById(item.productId()).ifPresent(product -> {
                int currentQty = product.getQuantity() != null ? product.getQuantity() : 0;
                product.setQuantity(currentQty + item.quantity());
                productRepository.save(product);
                log.info("Đã hoàn {} sản phẩm #{} (tồn mới: {})", item.quantity(), item.productId(), product.getQuantity());
            });
        }

        processedEventRepository.save(new ProcessedEvent(eventKey, "ORDER_CANCELLED"));
    }
}
