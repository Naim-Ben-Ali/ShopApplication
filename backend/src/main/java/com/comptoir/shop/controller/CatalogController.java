package com.comptoir.shop.controller;

import com.comptoir.shop.dto.CatalogDtos.CategoryDto;
import com.comptoir.shop.dto.CatalogDtos.ProductDto;
import com.comptoir.shop.dto.PageResponse;
import com.comptoir.shop.service.CategoryService;
import com.comptoir.shop.service.ProductService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

/** Catalogue public (consultation sans authentification). */
@RestController
@RequestMapping("/api")
public class CatalogController {

    private final ProductService productService;
    private final CategoryService categoryService;

    public CatalogController(ProductService productService, CategoryService categoryService) {
        this.productService = productService;
        this.categoryService = categoryService;
    }

    @GetMapping("/categories")
    public List<CategoryDto> categories() {
        return categoryService.findAll();
    }

    @GetMapping("/products")
    public PageResponse<ProductDto> products(@RequestParam(required = false) String q,
                                             @RequestParam(required = false) String category,
                                             @RequestParam(required = false) BigDecimal minPrice,
                                             @RequestParam(required = false) BigDecimal maxPrice,
                                             @RequestParam(defaultValue = "false") boolean inStock,
                                             @RequestParam(defaultValue = "newest") String sort,
                                             @RequestParam(defaultValue = "0") int page,
                                             @RequestParam(defaultValue = "12") int size) {
        return productService.search(q, category, minPrice, maxPrice, inStock, sort, page, size, false);
    }

    @GetMapping("/products/{id}")
    public ProductDto product(@PathVariable Long id) {
        return productService.findById(id, false);
    }
}
