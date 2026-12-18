package com.deryktech.mona_lisa_luxe_api.controller;

import java.security.Principal;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.deryktech.mona_lisa_luxe_api.dto.SellerProfileResponse;
import com.deryktech.mona_lisa_luxe_api.service.UserService;

@RestController
@RequestMapping("/api/seller/profile")
public class SellerProfileController {

    private final UserService userService;

    public SellerProfileController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<SellerProfileResponse> getSellerProfile(
            Principal principal) {

        SellerProfileResponse profile = userService
            .findSellerProfile(principal.getName())
            .map(SellerProfileResponse::from)
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Seller profile not found."
            ));

        return ResponseEntity.ok(profile);
    }
}