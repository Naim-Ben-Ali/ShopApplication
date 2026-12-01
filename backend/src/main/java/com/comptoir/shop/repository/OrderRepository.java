package com.comptoir.shop.repository;

import com.comptoir.shop.entity.Order;
import com.comptoir.shop.entity.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);

    Page<Order> findByStatus(OrderStatus status, Pageable pageable);

    long countByStatus(OrderStatus status);

    List<Order> findTop5ByOrderByCreatedAtDesc();

    @Query("select coalesce(sum(o.total), 0) from Order o where o.status <> com.comptoir.shop.entity.OrderStatus.CANCELLED")
    BigDecimal sumRevenue();
}
