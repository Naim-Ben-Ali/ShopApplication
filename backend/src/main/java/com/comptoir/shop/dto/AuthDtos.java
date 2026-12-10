package com.comptoir.shop.dto;

import com.comptoir.shop.entity.Role;
import com.comptoir.shop.entity.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegisterRequest(
            @NotBlank(message = "Le nom complet est obligatoire")
            @Size(min = 3, max = 100, message = "Le nom doit contenir entre 3 et 100 caractères")
            String fullName,
            @NotBlank(message = "L'email est obligatoire")
            @Email(message = "Format d'email invalide")
            @Pattern(regexp = "^[^@\\s]+@[^@\\s]+\\.[A-Za-z]{2,}$", message = "Format d'email invalide")
            String email,
            @NotBlank(message = "Le mot de passe est obligatoire")
            @Size(min = 8, max = 64, message = "Le mot de passe doit contenir entre 8 et 64 caractères")
            @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).+$", message = "Le mot de passe doit contenir au moins une lettre et un chiffre")
            String password) {
    }

    public record LoginRequest(
            @NotBlank(message = "L'email est obligatoire") String email,
            @NotBlank(message = "Le mot de passe est obligatoire") String password) {
    }

    public record ProfileUpdateRequest(
            @NotBlank(message = "Le nom complet est obligatoire")
            @Size(min = 3, max = 100, message = "Le nom doit contenir entre 3 et 100 caractères")
            String fullName,
            @Pattern(regexp = "^$|^\\+?[0-9](?: ?[0-9]){7,14}$", message = "Numéro de téléphone invalide")
            String phone,
            @Size(max = 255) String address) {
    }

    public record UserDto(Long id, String fullName, String email, Role role, String phone, String address) {
        public static UserDto from(User u) {
            return new UserDto(u.getId(), u.getFullName(), u.getEmail(), u.getRole(), u.getPhone(), u.getAddress());
        }
    }

    public record AuthResponse(String token, UserDto user) {
    }
}
