package com.comptoir.shop.service;

import com.comptoir.shop.dto.AuthDtos.*;
import com.comptoir.shop.entity.Role;
import com.comptoir.shop.entity.User;
import com.comptoir.shop.exception.ApiException;
import com.comptoir.shop.repository.UserRepository;
import com.comptoir.shop.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("Un compte existe déjà avec cet email");
        }
        User user = new User(req.fullName().trim(), email, passwordEncoder.encode(req.password()), Role.CLIENT);
        userRepository.save(user);
        return toAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new BadCredentialsException("bad credentials"));
        if (!passwordEncoder.matches(req.password(), user.getPassword())) {
            throw new BadCredentialsException("bad credentials");
        }
        return toAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public User getByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> ApiException.notFound("Utilisateur introuvable"));
    }

    @Transactional
    public UserDto updateProfile(String email, ProfileUpdateRequest req) {
        User user = getByEmail(email);
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone() == null || req.phone().isBlank() ? null : req.phone().trim());
        user.setAddress(req.address() == null || req.address().isBlank() ? null : req.address().trim());
        return UserDto.from(userRepository.save(user));
    }

    private AuthResponse toAuthResponse(User user) {
        return new AuthResponse(jwtService.generateToken(user.getEmail(), user.getRole().name()), UserDto.from(user));
    }
}
