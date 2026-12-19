package com.deryktech.mona_lisa_luxe_api.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.deryktech.mona_lisa_luxe_api.dto.SellerApplicationResponse;
import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.repository.SellerProfileRepository;
import com.deryktech.mona_lisa_luxe_api.service.UserService;

@RestController
@RequestMapping("/api/admin/sellers")
public class AdminSellerController {

    private final UserService userService;
    private final SellerProfileRepository sellerProfileRepository;

    public AdminSellerController(
            UserService userService,
            SellerProfileRepository sellerProfileRepository) {
        this.userService = userService;
        this.sellerProfileRepository = sellerProfileRepository;
    }

    @GetMapping("/pending")
    public ResponseEntity<List<SellerApplicationResponse>> getPendingSellers() {

        List<SellerApplicationResponse> sellers = userService.getPendingSellers()
            .stream()
            .map(user -> SellerApplicationResponse.from(
                user,
                sellerProfileRepository.findByUser_Id(user.getId()).orElse(null)
            ))
            .toList();

        return ResponseEntity.ok(sellers);
    }

    @GetMapping
    public ResponseEntity<List<SellerApplicationResponse>> getAllSellers() {

        List<SellerApplicationResponse> sellers = userService.getAllSellers()
            .stream()
            .map(user -> SellerApplicationResponse.from(
                user,
                sellerProfileRepository.findByUser_Id(user.getId()).orElse(null)
            ))
            .toList();

        return ResponseEntity.ok(sellers);
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<SellerApplicationResponse> approveSeller(
            @PathVariable Long id) {

        User seller = userService.reviewSeller(id, true);

        SellerApplicationResponse response = SellerApplicationResponse.from(
            seller,
            sellerProfileRepository.findByUser_Id(seller.getId()).orElse(null)
        );

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<SellerApplicationResponse> rejectSeller(
            @PathVariable Long id) {

        User seller = userService.reviewSeller(id, false);

        SellerApplicationResponse response = SellerApplicationResponse.from(
            seller,
            sellerProfileRepository.findByUser_Id(seller.getId()).orElse(null)
        );

        return ResponseEntity.ok(response);
    }
    @PatchMapping("/{id}/suspend")
    public ResponseEntity<SellerApplicationResponse> suspendSeller(
            @PathVariable Long id) {

        User seller = userService.suspendSeller(id);

        SellerApplicationResponse response = SellerApplicationResponse.from(
            seller,
            sellerProfileRepository.findByUser_Id(seller.getId()).orElse(null)
        );

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/restore")
    public ResponseEntity<SellerApplicationResponse> restoreSeller(
            @PathVariable Long id) {

        User seller = userService.restoreSeller(id);

        SellerApplicationResponse response = SellerApplicationResponse.from(
            seller,
            sellerProfileRepository.findByUser_Id(seller.getId()).orElse(null)
        );

        return ResponseEntity.ok(response);
    }
}