package com.example.paymentservice.service;

import com.example.paymentservice.client.OrderClient;
import com.example.paymentservice.dto.OrderSummaryResponse;
import com.example.paymentservice.dto.PageResponse;
import com.example.paymentservice.dto.PaymentCompletedMessage;
import com.example.paymentservice.dto.PaymentRequest;
import com.example.paymentservice.dto.PaymentResponse;
import com.example.paymentservice.entity.Payment;
import com.example.paymentservice.exception.BadRequestException;
import com.example.paymentservice.exception.ResourceNotFoundException;
import com.example.paymentservice.messaging.PaymentProducer;
import com.example.paymentservice.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
    private static final Set<String> ALLOWED_METHODS = Set.of("CASH", "BANK_TRANSFER", "QR", "CARD");

    private final PaymentRepository paymentRepository;
    private final OrderClient orderClient;
    private final PaymentProducer paymentProducer;

    public PaymentService(
        PaymentRepository paymentRepository,
        OrderClient orderClient,
        PaymentProducer paymentProducer
    ) {
        this.paymentRepository = paymentRepository;
        this.orderClient = orderClient;
        this.paymentProducer = paymentProducer;
    }

    public List<PaymentResponse> findAll() {
        log.info("Lấy danh sách tất cả giao dịch thanh toán");
        return paymentRepository.findAll(Sort.by(Sort.Direction.DESC, "id"))
            .stream()
            .map(this::toResponse)
            .toList();
    }

    public PageResponse<PaymentResponse> search(Long orderId, String status, String method, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<Payment> result = paymentRepository.searchPayments(
            orderId,
            status != null ? status.trim().toUpperCase() : null,
            method != null ? method.trim().toUpperCase() : null,
            PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"))
        );
        List<PaymentResponse> content = result.getContent().stream().map(this::toResponse).toList();
        return new PageResponse<>(content, result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    public PaymentResponse findById(Long id) {
        Payment payment = paymentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch thanh toán có ID: " + id));
        return toResponse(payment);
    }

    public List<PaymentResponse> findByOrderId(Long orderId) {
        return paymentRepository.findByOrderIdOrderByIdDesc(orderId)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public PaymentResponse create(PaymentRequest request) {
        String method = request.getMethod().trim().toUpperCase();
        if (!ALLOWED_METHODS.contains(method)) {
            throw new BadRequestException("Phương thức thanh toán phải là CASH, BANK_TRANSFER, QR hoặc CARD");
        }

        OrderSummaryResponse order = orderClient.getOrderById(request.getOrderId());
        if (order == null || order.id() == null) {
            throw new ResourceNotFoundException("Không tìm thấy đơn hàng có ID: " + request.getOrderId());
        }
        if ("CANCELLED".equalsIgnoreCase(order.status())) {
            throw new BadRequestException("Không thể thanh toán cho đơn hàng đã bị hủy #" + order.id());
        }
        if ("COMPLETED".equalsIgnoreCase(order.status())
                || paymentRepository.existsByOrderIdAndStatus(order.id(), "PAID")) {
            throw new BadRequestException("Đơn hàng #" + order.id() + " đã được thanh toán trước đó");
        }

        BigDecimal amount = order.totalAmount() != null ? order.totalAmount() : BigDecimal.ZERO;
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Số tiền đơn hàng không hợp lệ để thanh toán");
        }

        Payment payment = new Payment();
        payment.setOrderId(order.id());
        payment.setCustomerId(order.customerId());
        payment.setAmount(amount);
        payment.setMethod(method);
        payment.setStatus("PAID");
        payment.setTransactionCode("PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        payment.setNote(request.getNote() != null ? request.getNote().trim() : "Thanh toán đơn hàng #" + order.id());
        payment.setPaidAt(LocalDateTime.now());

        Payment saved = paymentRepository.save(payment);
        log.info("Thanh toán thành công paymentId={}, orderId={}, amount={}, method={}",
            saved.getId(), saved.getOrderId(), saved.getAmount(), saved.getMethod());

        paymentProducer.publishPaymentEvent(new PaymentCompletedMessage(
            UUID.randomUUID().toString(),
            saved.getOrderId(),
            saved.getId(),
            "PAID",
            saved.getAmount(),
            saved.getMethod()
        ));

        return toResponse(saved);
    }

    @Transactional
    public PaymentResponse refund(Long id) {
        Payment payment = paymentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch thanh toán có ID: " + id));
        if (!"PAID".equalsIgnoreCase(payment.getStatus())) {
            throw new BadRequestException("Chỉ có thể hoàn tiền giao dịch ở trạng thái PAID");
        }

        payment.setStatus("REFUNDED");
        payment.setNote((payment.getNote() != null ? payment.getNote() + " | " : "") + "Đã hoàn tiền");
        Payment saved = paymentRepository.save(payment);
        log.info("Hoàn tiền giao dịch paymentId={}, orderId={}", saved.getId(), saved.getOrderId());

        paymentProducer.publishPaymentEvent(new PaymentCompletedMessage(
            UUID.randomUUID().toString(),
            saved.getOrderId(),
            saved.getId(),
            "REFUNDED",
            saved.getAmount(),
            saved.getMethod()
        ));

        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        Payment payment = paymentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch thanh toán có ID: " + id));
        if ("PAID".equalsIgnoreCase(payment.getStatus())) {
            throw new BadRequestException("Không thể xóa giao dịch đã thanh toán (PAID), hãy hoàn tiền trước");
        }
        paymentRepository.delete(payment);
        log.info("Đã xóa giao dịch thanh toán paymentId={}", id);
    }

    private PaymentResponse toResponse(Payment payment) {
        return new PaymentResponse(
            payment.getId(),
            payment.getOrderId(),
            payment.getCustomerId(),
            payment.getAmount(),
            payment.getMethod(),
            payment.getStatus(),
            payment.getTransactionCode(),
            payment.getNote(),
            payment.getPaidAt()
        );
    }
}
