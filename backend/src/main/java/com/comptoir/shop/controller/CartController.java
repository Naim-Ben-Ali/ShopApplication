package com.comptoir.shop.controller;

import com.comptoir.shop.dto.CartDtos.*;
import com.comptoir.shop.entity.User;
import com.comptoir.shop.service.CartService;
import com.comptoir.shop.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;
    private final UserService userService;

    public CartController(CartService cartService, UserService userService) {
        this.cartService = cartService;
        this.userService = userService;
    }

    @GetMapping
    public CartDto get(@AuthenticationPrincipal UserDetails principal) {
        return cartService.getCart(user(principal));
    }

    @PostMapping("/items")
    public CartDto add(@AuthenticationPrincipal UserDetails principal, @Valid @RequestBody AddToCartRequest req) {
        return cartService.addItem(user(principal), req.productId(), req.quantity());
    }

    @PutMapping("/items/{productId}")
    public CartDto update(@AuthenticationPrincipal UserDetails principal, @PathVariable Long productId,
                          @Valid @RequestBody UpdateCartItemRequest req) {
        return cartService.updateItem(user(principal), productId, req.quantity());
    }

    @DeleteMapping("/items/{productId}")
    public CartDto remove(@AuthenticationPrincipal UserDetails principal, @PathVariable Long productId) {
        return cartService.removeItem(user(principal), productId);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clear(@AuthenticationPrincipal UserDetails principal) {
        cartService.clear(user(principal));
    }

    private User user(UserDetails principal) {
        return userService.getByEmail(principal.getUsername());
    }
}
