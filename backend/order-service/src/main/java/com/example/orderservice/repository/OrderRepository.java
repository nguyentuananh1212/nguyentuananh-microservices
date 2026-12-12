package com.example.orderservice.repository;

import com.example.orderservice.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByCustomerId(Long customerId);

    List<Order> findByCustomerIdOrderByIdDesc(Long customerId);

    List<Order> findByStatus(String status);

    @Query("""
        SELECT o FROM Order o
        WHERE (:keyword IS NULL OR :keyword = '' OR LOWER(o.customerName) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND (:status IS NULL OR :status = '' OR o.status = :status)
          AND (:customerId IS NULL OR o.customerId = :customerId)
        """)
    Page<Order> searchOrders(
        @Param("keyword") String keyword,
        @Param("status") String status,
        @Param("customerId") Long customerId,
        Pageable pageable
    );
}
