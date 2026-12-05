package com.example.productservice.messaging;

import com.example.productservice.config.RabbitMQConfig;
import com.example.productservice.dto.OrderInventoryMessage;
import com.example.productservice.dto.OrderItemQuantityMessage;
import com.example.productservice.entity.Product;
import com.example.productservice.repository.ProductRepository;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class InventoryConsumer {

    private final ProductRepository productRepository;

    public InventoryConsumer(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.INVENTORY_QUEUE)
    @Transactional
    public void handleOrderCreated(OrderInventoryMessage message) {
        if (message == null || message.orderId() == null || message.items() == null || message.items().isEmpty()) {
            System.err.println("Inventory Consumer - Message không hợp lệ (thiếu thông tin đơn hàng)");
            throw new AmqpRejectAndDontRequeueException("Message đơn hàng không hợp lệ");
        }

        System.out.println("Inventory Consumer - Nhận yêu cầu trừ kho cho Order #" + message.orderId());
        System.out.println("Consumer Thread: " + Thread.currentThread().getName());

        for (OrderItemQuantityMessage item : message.items()) {
            if (item == null || item.productId() == null || item.productId() <= 0
                    || item.quantity() == null || item.quantity() <= 0) {
                System.err.println("Inventory Consumer - Item không hợp lệ: " + item);
                throw new AmqpRejectAndDontRequeueException("Dữ liệu sản phẩm hoặc số lượng không hợp lệ");
            }

            Product product = productRepository.findById(item.productId())
                .orElseThrow(() -> new AmqpRejectAndDontRequeueException(
                    "Không tìm thấy sản phẩm: " + item.productId()
                ));

            int currentQty = product.getQuantity() != null ? product.getQuantity() : 0;
            if (currentQty < item.quantity()) {
                System.err.println("Inventory Consumer - Không đủ tồn kho cho sản phẩm #" + item.productId());
                throw new AmqpRejectAndDontRequeueException(
                    "Sản phẩm #" + item.productId() + " không đủ tồn kho"
                );
            }

            product.setQuantity(currentQty - item.quantity());
            productRepository.save(product);
            System.out.println(
                "Inventory Consumer - Đã trừ " + item.quantity()
                + " sản phẩm #" + item.productId()
                + " (tồn mới: " + product.getQuantity() + ")"
            );
        }
    }
}
