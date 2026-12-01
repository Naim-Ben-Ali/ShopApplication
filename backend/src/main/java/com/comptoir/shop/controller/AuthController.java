package com.comptoir.shop.controller;

import com.comptoir.shop.dto.AuthDtos.*;
import com.comptoir.shop.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return userService.register(req);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return userService.login(req);
    }

    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal UserDetails principal) {
        return UserDto.from(userService.getByEmail(principal.getUsername()));
    }

    @PutMapping("/me")
    public UserDto updateMe(@AuthenticationPrincipal UserDetails principal, @Valid @RequestBody ProfileUpdateRequest req) {
        return userService.updateProfile(principal.getUsername(), req);
    }
}
