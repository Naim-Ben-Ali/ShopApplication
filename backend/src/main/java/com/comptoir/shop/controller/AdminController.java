package com.comptoir.shop.controller;

import com.comptoir.shop.dto.CatalogDtos.*;
import com.comptoir.shop.dto.DashboardDto;
import com.comptoir.shop.dto.OrderDtos.OrderDto;
import com.comptoir.shop.dto.OrderDtos.StatusUpdateRequest;
import com.comptoir.shop.dto.PageResponse;
import com.comptoir.shop.entity.OrderStatus;
import com.comptoir.shop.service.CategoryService;
import com.comptoir.shop.service.DashboardService;
import com.comptoir.shop.service.OrderService;
import com.comptoir.shop.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Back-office : reserve au role ADMIN (voir SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ProductService productService;
    private final CategoryService categoryService;
    private final OrderService orderService;
    private final DashboardService dashboardService;

    public AdminController(ProductService productService, CategoryService categoryService,
                           OrderService orderService, DashboardService dashboardService) {
        this.productService = productService;
        this.categoryService = categoryService;
        this.orderService = orderService;
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard")
    public DashboardDto dashboard() {
        return dashboardService.build();
    }

    // ----- Produits -----

    @GetMapping("/products")
    public PageResponse<ProductDto> products(@RequestParam(required = false) String q,
                                             @RequestParam(required = false) String category,
                                             @RequestParam(defaultValue = "newest") String sort,
                                             @RequestParam(defaultValue = "0") int page,
                                             @RequestParam(defaultValue = "20") int size) {
        return productService.search(q, category, null, null, false, sort, page, size, true);
    }

    @GetMapping("/products/low-stock")
    public List<ProductDto> lowStock() {
        return productService.lowStock();
    }

    @GetMapping("/products/{id}")
    public ProductDto product(@PathVariable Long id) {
        return productService.findById(id, true);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDto create(@Valid @RequestBody ProductRequest req) {
        return productService.create(req);
    }

    @PutMapping("/products/{id}")
    public ProductDto update(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        return productService.update(id, req);
    }

    @PatchMapping("/products/{id}/stock")
    public ProductDto updateStock(@PathVariable Long id, @Valid @RequestBody StockUpdateRequest req) {
        return productService.updateStock(id, req.stock());
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void archive(@PathVariable Long id) {
        productService.archive(id);
    }

    // ----- Catégories -----

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryDto createCategory(@Valid @RequestBody CategoryRequest req) {
        return categoryService.create(req);
    }

    @PutMapping("/categories/{id}")
    public CategoryDto updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest req) {
        return categoryService.update(id, req);
    }

    @DeleteMapping("/categories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(@PathVariable Long id) {
        categoryService.delete(id);
    }

    // ----- Commandes -----

    @GetMapping("/orders")
    public PageResponse<OrderDto> orders(@RequestParam(required = false) OrderStatus status,
                                         @RequestParam(defaultValue = "0") int page,
                                         @RequestParam(defaultValue = "20") int size) {
        return orderService.findAll(status, page, size);
    }

    @GetMapping("/orders/{id}")
    public OrderDto order(@PathVariable Long id) {
        return orderService.findById(id);
    }

    @PatchMapping("/orders/{id}/status")
    public OrderDto updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest req) {
        return orderService.updateStatus(id, req.status());
    }
}
