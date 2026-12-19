package com.deryktech.mona_lisa_luxe_api.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.deryktech.mona_lisa_luxe_api.dto.LoginResponse;
import com.deryktech.mona_lisa_luxe_api.dto.SellerProfileResponse;
import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.repository.SellerProfileRepository;
import com.deryktech.mona_lisa_luxe_api.service.UserService;

@RestController
@RequestMapping("/api/auth")
public class CurrentUserController {

    private final UserService userService;
    private final SellerProfileRepository sellerProfileRepository;

    public CurrentUserController(
            UserService userService,
            SellerProfileRepository sellerProfileRepository) {
        this.userService = userService;
        this.sellerProfileRepository = sellerProfileRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<CurrentUserResponse> getCurrentUser(
            Authentication authentication) {

        User user = userService.findByEmail(authentication.getName())
            .orElseThrow(() -> new IllegalStateException("User account not found."));

        SellerProfileResponse sellerProfile = sellerProfileRepository
            .findByUser_Id(user.getId())
            .map(SellerProfileResponse::from)
            .orElse(null);

        return ResponseEntity.ok(new CurrentUserResponse(
            LoginResponse.UserDetails.from(user),
            sellerProfile
        ));
    }

    public record CurrentUserResponse(
        LoginResponse.UserDetails user,
        SellerProfileResponse sellerProfile
    ) {}
}
