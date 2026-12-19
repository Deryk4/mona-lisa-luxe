package com.deryktech.mona_lisa_luxe_api.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.deryktech.mona_lisa_luxe_api.dto.PublicShopResponse;
import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.repository.SellerProfileRepository;

@RestController
@RequestMapping("/api/shops")
public class PublicShopController {

    private final SellerProfileRepository sellerProfileRepository;

    public PublicShopController(SellerProfileRepository sellerProfileRepository) {
        this.sellerProfileRepository = sellerProfileRepository;
    }

    @GetMapping("/{sellerId}")
    @Transactional(readOnly = true)
    public ResponseEntity<PublicShopResponse> getShop(@PathVariable Long sellerId) {
        return sellerProfileRepository.findByUser_Id(sellerId)
            .filter(profile ->
                profile.getUser().getRole() == User.Role.SELLER &&
                profile.getUser().getAccountStatus() == User.AccountStatus.ACTIVE
            )
            .map(profile -> new PublicShopResponse(
                profile.getUser().getId(),
                profile.getShopName(),
                profile.getUser().getFullName(),
                profile.getCategories(),
                profile.getPickupLocation()
            ))
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }
}