package com.deryktech.mona_lisa_luxe_api.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.deryktech.mona_lisa_luxe_api.dto.LoginResponse;
import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.service.UserService;

@RestController
@RequestMapping("/api/auth")
public class CurrentUserController {

    private final UserService userService;

    public CurrentUserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<LoginResponse.UserDetails> getCurrentUser(
            Authentication authentication) {

        User user = userService.findByEmail(authentication.getName())
            .orElseThrow(() -> new IllegalStateException("User account not found."));

        return ResponseEntity.ok(
            LoginResponse.UserDetails.from(user)
        );
    }
}
