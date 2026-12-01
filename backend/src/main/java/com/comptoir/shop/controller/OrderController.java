package com.comptoir.shop.controller;

import com.comptoir.shop.dto.OrderDtos.CheckoutRequest;
import com.comptoir.shop.dto.OrderDtos.OrderDto;
import com.comptoir.shop.entity.User;
import com.comptoir.shop.service.OrderService;
import com.comptoir.shop.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final UserService userService;

    public OrderController(OrderService orderService, UserService userService) {
        this.orderService = orderService;
        this.userService = userService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderDto checkout(@AuthenticationPrincipal UserDetails principal, @Valid @RequestBody CheckoutRequest req) {
        return orderService.checkout(user(principal), req);
    }

    @GetMapping
    public List<OrderDto> mine(@AuthenticationPrincipal UserDetails principal) {
        return orderService.findMine(user(principal));
    }

    @GetMapping("/{id}")
    public OrderDto one(@AuthenticationPrincipal UserDetails principal, @PathVariable Long id) {
        return orderService.findMineById(user(principal), id);
    }

    @PostMapping("/{id}/cancel")
    public OrderDto cancel(@AuthenticationPrincipal UserDetails principal, @PathVariable Long id) {
        return orderService.cancelByCustomer(user(principal), id);
    }

    private User user(UserDetails principal) {
        return userService.getByEmail(principal.getUsername());
    }
}
