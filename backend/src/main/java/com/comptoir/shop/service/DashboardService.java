package com.comptoir.shop.service;

import com.comptoir.shop.dto.CatalogDtos.ProductDto;
import com.comptoir.shop.dto.DashboardDto;
import com.comptoir.shop.dto.OrderDtos.OrderDto;
import com.comptoir.shop.entity.OrderStatus;
import com.comptoir.shop.entity.Role;
import com.comptoir.shop.repository.OrderRepository;
import com.comptoir.shop.repository.ProductRepository;
import com.comptoir.shop.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public DashboardService(ProductRepository productRepository, OrderRepository orderRepository,
                            UserRepository userRepository) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public DashboardDto build() {
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (OrderStatus s : OrderStatus.values()) {
            byStatus.put(s.name(), orderRepository.countByStatus(s));
        }
        List<ProductDto> lowStock = productRepository.findLowStock().stream().map(ProductDto::from).toList();
        return new DashboardDto(
                productRepository.count(),
                userRepository.countByRole(Role.CLIENT),
                orderRepository.count(),
                PricingPolicy.scale(orderRepository.sumRevenue()),
                byStatus.get(OrderStatus.PENDING.name()),
                lowStock.size(),
                byStatus,
                orderRepository.findTop5ByOrderByCreatedAtDesc().stream().map(OrderDto::from).toList(),
                lowStock.stream().limit(8).toList());
    }
}
