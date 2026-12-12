package com.example.paymentservice.client;

import com.example.paymentservice.dto.OrderSummaryResponse;
import com.example.paymentservice.exception.BadRequestException;
import com.example.paymentservice.exception.ResourceNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
public class OrderClient {

    private static final Logger log = LoggerFactory.getLogger(OrderClient.class);
    private final RestClient restClient;

    public OrderClient(
        RestClient.Builder builder,
        @Value("${services.order.url}") String url
    ) {
        this.restClient = builder
            .baseUrl(url)
            .build();
    }

    public OrderSummaryResponse getOrderById(Long orderId) {
        try {
            return restClient.get()
                .uri("/api/orders/{id}", orderId)
                .retrieve()
                .body(OrderSummaryResponse.class);
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ResourceNotFoundException("Không tìm thấy đơn hàng có ID: " + orderId);
        } catch (RestClientException ex) {
            log.error("Không thể kết nối tới order-service khi kiểm tra orderId={}: {}", orderId, ex.getMessage());
            throw new BadRequestException("Không thể kết nối tới Order Service để xác minh đơn hàng");
        }
    }
}
