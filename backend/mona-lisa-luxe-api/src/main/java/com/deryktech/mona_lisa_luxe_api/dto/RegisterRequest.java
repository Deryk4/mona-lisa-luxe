package com.deryktech.mona_lisa_luxe_api.dto;

import java.util.List;

import com.deryktech.mona_lisa_luxe_api.entity.User;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegisterRequest(

    @NotBlank(message = "Full name is required.")
    @Size(max = 100, message = "Full name cannot exceed 100 characters.")
    String fullName,

    @NotBlank(message = "Email is required.")
    @Email(message = "Enter a valid email address.")
    @Size(max = 150, message = "Email cannot exceed 150 characters.")
    String email,

    @Size(max = 20, message = "Phone number cannot exceed 20 characters.")
    String phone,

    @NotBlank(message = "Password is required.")
    @Size(min = 8, message = "Password must contain at least 8 characters.")
    String password,

    @NotNull(message = "Account role is required.")
    User.Role role,

    @Size(max = 150, message = "Shop name cannot exceed 150 characters.")
    String shopName,

    List<String> categories,

    @Size(max = 100, message = "Pickup location cannot exceed 100 characters.")
    String pickupLocation

) {
}