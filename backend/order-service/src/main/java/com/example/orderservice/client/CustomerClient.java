package com.example.orderservice.client;

import com.example.orderservice.dto.CustomerSummaryResponse;
import com.example.orderservice.exception.BadRequestException;
import com.example.orderservice.exception.ResourceNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
public class CustomerClient {

    private static final Logger log = LoggerFactory.getLogger(CustomerClient.class);
    private final RestClient restClient;

    public CustomerClient(
        RestClient.Builder builder,
        @Value("${services.customer.url}") String url
    ) {
        this.restClient = builder
            .baseUrl(url)
            .build();
    }

    public CustomerSummaryResponse getById(Long customerId) {
        try {
            return restClient.get()
                .uri("/api/customers/{id}", customerId)
                .retrieve()
                .body(CustomerSummaryResponse.class);
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ResourceNotFoundException("Không tìm thấy khách hàng có ID: " + customerId);
        } catch (RestClientException ex) {
            log.error("Không thể kết nối tới customer-service khi kiểm tra customerId={}: {}", customerId, ex.getMessage());
            throw new BadRequestException("Không thể kết nối tới Customer Service để xác minh khách hàng");
        }
    }
}
