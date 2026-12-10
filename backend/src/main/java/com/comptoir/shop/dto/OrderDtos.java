package com.comptoir.shop.dto;

import com.comptoir.shop.entity.Order;
import com.comptoir.shop.entity.OrderItem;
import com.comptoir.shop.entity.OrderStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {
    }

    public record CheckoutRequest(
            @NotBlank(message = "Le nom du destinataire est obligatoire") @Size(max = 100) String recipientName,
            @NotBlank(message = "Le téléphone est obligatoire")
            @Pattern(regexp = "^\\+?[0-9](?: ?[0-9]){7,14}$", message = "Numéro de téléphone invalide (8 a 15 chiffres)")
            String phone,
            @NotBlank(message = "L'adresse de livraison est obligatoire")
            @Size(min = 5, max = 255, message = "L'adresse doit contenir entre 5 et 255 caractères")
            String shippingAddress,
            @NotBlank(message = "La ville est obligatoire") @Size(max = 80) String city) {
    }

    public record StatusUpdateRequest(@NotNull(message = "Le statut est obligatoire") OrderStatus status) {
    }

    public record OrderItemDto(Long productId, String productName, BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {
        public static OrderItemDto from(OrderItem i) {
            return new OrderItemDto(i.getProduct() != null ? i.getProduct().getId() : null,
                    i.getProductName(), i.getUnitPrice(), i.getQuantity(), i.getLineTotal());
        }
    }

    public record OrderDto(Long id, String reference, OrderStatus status, BigDecimal subtotal, BigDecimal shippingFee,
                           BigDecimal total, String recipientName, String phone, String shippingAddress, String city,
                           String customerName, String customerEmail, int itemCount, List<OrderItemDto> items,
                           List<OrderStatus> allowedNextStatuses, LocalDateTime createdAt, LocalDateTime updatedAt) {
        public static OrderDto from(Order o) {
            List<OrderItemDto> items = o.getItems().stream().map(OrderItemDto::from).toList();
            int count = o.getItems().stream().mapToInt(OrderItem::getQuantity).sum();
            return new OrderDto(o.getId(), o.getReference(), o.getStatus(), o.getSubtotal(), o.getShippingFee(),
                    o.getTotal(), o.getRecipientName(), o.getPhone(), o.getShippingAddress(), o.getCity(),
                    o.getUser().getFullName(), o.getUser().getEmail(), count, items,
                    o.getStatus().allowedNext().stream().sorted().toList(), o.getCreatedAt(), o.getUpdatedAt());
        }
    }
}
