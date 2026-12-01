package com.comptoir.shop.service;

import com.comptoir.shop.dto.CatalogDtos.ProductDto;
import com.comptoir.shop.dto.CatalogDtos.ProductRequest;
import com.comptoir.shop.dto.PageResponse;
import com.comptoir.shop.entity.Category;
import com.comptoir.shop.entity.Product;
import com.comptoir.shop.exception.ApiException;
import com.comptoir.shop.repository.CategoryRepository;
import com.comptoir.shop.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    /**
     * Recherche multi-criteres du catalogue.
     *
     * @param includeInactive true uniquement pour l'administration
     */
    @Transactional(readOnly = true)
    public PageResponse<ProductDto> search(String q, String category, BigDecimal minPrice, BigDecimal maxPrice,
                                          boolean inStockOnly, String sort, int page, int size, boolean includeInactive) {
        if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0) {
            throw ApiException.badRequest("Le prix minimum doit être inférieur ou égal au prix maximum");
        }
        if (page < 0 || size < 1 || size > 100) {
            throw ApiException.badRequest("Pagination invalide");
        }
        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> p = new ArrayList<>();
            if (!includeInactive) p.add(cb.isTrue(root.get("active")));
            if (q != null && !q.isBlank()) {
                String like = "%" + q.trim().toLowerCase() + "%";
                p.add(cb.or(cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(root.get("description")), like),
                        cb.like(cb.lower(root.get("sku")), like)));
            }
            if (category != null && !category.isBlank()) p.add(cb.equal(root.get("category").get("slug"), category));
            if (minPrice != null) p.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            if (maxPrice != null) p.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            if (inStockOnly) p.add(cb.greaterThan(root.get("stock"), 0));
            return cb.and(p.toArray(Predicate[]::new));
        };
        Sort order = switch (sort == null ? "" : sort) {
            case "price_asc" -> Sort.by("price").ascending();
            case "price_desc" -> Sort.by("price").descending();
            case "name" -> Sort.by("name").ascending();
            case "stock" -> Sort.by("stock").ascending();
            default -> Sort.by("createdAt").descending().and(Sort.by("id").descending());
        };
        return PageResponse.of(productRepository.findAll(spec, PageRequest.of(page, size, order)), ProductDto::from);
    }

    @Transactional(readOnly = true)
    public ProductDto findById(Long id, boolean includeInactive) {
        Product p = getEntity(id);
        if (!p.isActive() && !includeInactive) {
            throw ApiException.notFound("Produit introuvable");
        }
        return ProductDto.from(p);
    }

    @Transactional(readOnly = true)
    public List<ProductDto> lowStock() {
        return productRepository.findLowStock().stream().map(ProductDto::from).toList();
    }

    @Transactional
    public ProductDto create(ProductRequest req) {
        if (productRepository.existsBySkuIgnoreCase(req.sku().trim())) {
            throw ApiException.conflict("Un produit avec cette référence (SKU) existe déjà");
        }
        Product p = new Product();
        apply(p, req);
        return ProductDto.from(productRepository.save(p));
    }

    @Transactional
    public ProductDto update(Long id, ProductRequest req) {
        Product p = getEntity(id);
        if (productRepository.existsBySkuIgnoreCaseAndIdNot(req.sku().trim(), id)) {
            throw ApiException.conflict("Un produit avec cette référence (SKU) existe déjà");
        }
        apply(p, req);
        return ProductDto.from(productRepository.save(p));
    }

    @Transactional
    public ProductDto updateStock(Long id, int stock) {
        Product p = getEntity(id);
        p.setStock(stock);
        return ProductDto.from(productRepository.save(p));
    }

    /** Archivage (suppression logique) : conserve l'historique des commandes. */
    @Transactional
    public void archive(Long id) {
        Product p = getEntity(id);
        p.setActive(false);
        productRepository.save(p);
    }

    private Product getEntity(Long id) {
        return productRepository.findById(id).orElseThrow(() -> ApiException.notFound("Produit introuvable"));
    }

    private void apply(Product p, ProductRequest req) {
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> ApiException.badRequest("Catégorie inexistante"));
        p.setSku(req.sku().trim().toUpperCase());
        p.setName(req.name().trim());
        p.setDescription(req.description());
        p.setPrice(PricingPolicy.scale(req.price()));
        p.setStock(req.stock());
        p.setAlertThreshold(req.alertThreshold());
        p.setImageUrl(req.imageUrl() == null || req.imageUrl().isBlank() ? null : req.imageUrl().trim());
        p.setCategory(category);
        p.setActive(req.active() == null || req.active());
    }
}
