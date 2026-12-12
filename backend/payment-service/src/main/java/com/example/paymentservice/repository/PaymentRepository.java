package com.example.paymentservice.repository;

import com.example.paymentservice.entity.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByOrderIdOrderByIdDesc(Long orderId);

    boolean existsByOrderIdAndStatus(Long orderId, String status);

    @Query("""
        SELECT p FROM Payment p
        WHERE (:orderId IS NULL OR p.orderId = :orderId)
          AND (:status IS NULL OR :status = '' OR p.status = :status)
          AND (:method IS NULL OR :method = '' OR p.method = :method)
        """)
    Page<Payment> searchPayments(
        @Param("orderId") Long orderId,
        @Param("status") String status,
        @Param("method") String method,
        Pageable pageable
    );
}
