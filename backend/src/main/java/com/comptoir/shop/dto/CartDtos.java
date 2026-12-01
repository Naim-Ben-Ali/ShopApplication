package com.comptoir.shop.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public final class CartDtos {

    private CartDtos() {
    }

    public record AddToCartRequest(
            @NotNull(message = "Le produit est obligatoire") Long productId,
            @NotNull(message = "La quantité est obligatoire")
            @Min(value = 1, message = "La quantité minimale est 1")
            @Max(value = 10, message = "La quantité maximale par article est 10")
            Integer quantity) {
    }

    public record UpdateCartItemRequest(
            @NotNull(message = "La quantité est obligatoire")
            @Min(value = 1, message = "La quantité minimale est 1")
            @Max(value = 10, message = "La quantité maximale par article est 10")
            Integer quantity) {
    }

    public record CartItemDto(Long productId, String sku, String name, String imageUrl, String categoryName,
                              BigDecimal unitPrice, int quantity, BigDecimal lineTotal, int availableStock) {
    }

    public record CartDto(List<CartItemDto> items, int itemCount, BigDecimal subtotal,
                          BigDecimal shippingFee, BigDecimal total, BigDecimal freeShippingThreshold) {
    }
}
