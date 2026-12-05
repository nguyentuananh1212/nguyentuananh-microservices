package com.example.orderservice.controller;

import com.example.orderservice.dto.EmailMessage;
import com.example.orderservice.messaging.EmailProducer;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailProducer emailProducer;

    public AsyncDemoController(EmailProducer emailProducer) {
        this.emailProducer = emailProducer;
    }

    @PostMapping("/order")
    public String createOrder(@Valid @RequestBody(required = false) EmailMessage request) throws InterruptedException {
        System.out.println("Bắt đầu đặt hàng");
        System.out.println("Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000); // Mô phỏng xử lý đơn hàng
        System.out.println("Lưu đơn hàng thành công");

        EmailMessage message = request != null
            ? request
            : new EmailMessage(
                "customer@example.com",
                "Xác nhận đơn hàng",
                "Gửi Email xác nhận đơn hàng"
            );

        // emailService.sendEmail(); // comment không được xóa
        emailProducer.sendMessage(message);
        System.out.println("Trả Response cho Client");

        return "Đặt hàng thành công";
    }
}
