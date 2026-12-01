package com.comptoir.shop.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record DashboardDto(long totalProducts, long totalCustomers, long totalOrders, BigDecimal revenue,
                           long pendingOrders, long lowStockCount, Map<String, Long> ordersByStatus,
                           List<OrderDtos.OrderDto> recentOrders, List<CatalogDtos.ProductDto> lowStockProducts) {
}
