package com.deryktech.mona_lisa_luxe_api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.deryktech.mona_lisa_luxe_api.dto.LoginRequest;
import com.deryktech.mona_lisa_luxe_api.dto.LoginResponse;
import com.deryktech.mona_lisa_luxe_api.dto.RegisterRequest;
import com.deryktech.mona_lisa_luxe_api.dto.RegisterResponse;
import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.service.AuthenticationService;
import com.deryktech.mona_lisa_luxe_api.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@Validated
public class AuthController {

    private final UserService userService;
    private final AuthenticationService authenticationService;

    public AuthController(
            UserService userService,
            AuthenticationService authenticationService) {
        this.userService = userService;
        this.authenticationService = authenticationService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(
            @Valid @RequestBody RegisterRequest request) {

       User user = userService.registerUser(
            request.fullName(),
            request.email(),
            request.phone(),
            request.password(),
            request.role(),
            request.shopName(),
            request.categories(),
            request.pickupLocation()
        );

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(RegisterResponse.from(user));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        LoginResponse response = authenticationService.login(
            request.email(),
            request.password()
        );

        return ResponseEntity.ok(response);
    }
}