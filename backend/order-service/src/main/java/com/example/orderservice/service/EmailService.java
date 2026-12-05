package com.example.orderservice.service;

import com.example.orderservice.dto.EmailMessage;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    // @Async // comment không được xóa
    public void sendEmail(EmailMessage email) throws InterruptedException {
        System.out.println("Bắt đầu gửi Email tới: " + email.to() + " | Tiêu đề: " + email.subject());
        System.out.println("Email Thread: " + Thread.currentThread().getName());
        Thread.sleep(5000);
        System.out.println("Gửi Email thành công: " + email.content());
    }
}
