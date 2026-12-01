package com.comptoir.shop.dto;

import com.comptoir.shop.entity.Category;
import com.comptoir.shop.entity.Product;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public final class CatalogDtos {

    private CatalogDtos() {
    }

    public record CategoryDto(Long id, String name, String slug, String description, long productCount) {
        public static CategoryDto from(Category c, long productCount) {
            return new CategoryDto(c.getId(), c.getName(), c.getSlug(), c.getDescription(), productCount);
        }
    }

    public record CategoryRequest(
            @NotBlank(message = "Le nom est obligatoire") @Size(max = 80) String name,
            @Size(max = 255) String description) {
    }

    public record ProductDto(Long id, String sku, String name, String description, BigDecimal price,
                             int stock, int alertThreshold, boolean lowStock, String imageUrl,
                             Long categoryId, String categoryName, String categorySlug,
                             boolean active, LocalDateTime createdAt) {
        public static ProductDto from(Product p) {
            return new ProductDto(p.getId(), p.getSku(), p.getName(), p.getDescription(), p.getPrice(),
                    p.getStock(), p.getAlertThreshold(), p.isLowStock(), p.getImageUrl(),
                    p.getCategory().getId(), p.getCategory().getName(), p.getCategory().getSlug(),
                    p.isActive(), p.getCreatedAt());
        }
    }

    public record ProductRequest(
            @NotBlank(message = "La référence (SKU) est obligatoire") @Size(max = 40) String sku,
            @NotBlank(message = "Le nom est obligatoire") @Size(max = 150) String name,
            @Size(max = 2000) String description,
            @NotNull(message = "Le prix est obligatoire")
            @DecimalMin(value = "0.001", message = "Le prix doit être strictement positif")
            @DecimalMax(value = "99999.999", message = "Le prix ne peut pas dépasser 99 999,999")
            BigDecimal price,
            @NotNull(message = "Le stock est obligatoire")
            @Min(value = 0, message = "Le stock ne peut pas être négatif")
            @Max(value = 100000, message = "Le stock ne peut pas dépasser 100 000")
            Integer stock,
            @NotNull(message = "Le seuil d'alerte est obligatoire")
            @Min(value = 0, message = "Le seuil d'alerte ne peut pas être négatif")
            Integer alertThreshold,
            @Size(max = 500) String imageUrl,
            @NotNull(message = "La catégorie est obligatoire") Long categoryId,
            Boolean active) {
    }

    public record StockUpdateRequest(
            @NotNull(message = "Le stock est obligatoire")
            @Min(value = 0, message = "Le stock ne peut pas être négatif")
            @Max(value = 100000, message = "Le stock ne peut pas dépasser 100 000")
            Integer stock) {
    }
}
