package com.deryktech.mona_lisa_luxe_api.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.deryktech.mona_lisa_luxe_api.dto.RegisterResponse;
import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.service.UserService;

@RestController
@RequestMapping("/api/admin/sellers")
public class AdminSellerController {

    private final UserService userService;

    public AdminSellerController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/pending")
    public ResponseEntity<List<RegisterResponse>> getPendingSellers() {

        List<RegisterResponse> sellers = userService.getPendingSellers()
            .stream()
            .map(RegisterResponse::from)
            .toList();

        return ResponseEntity.ok(sellers);
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<RegisterResponse> approveSeller(
            @PathVariable Long id) {

        User seller = userService.reviewSeller(id, true);

        return ResponseEntity.ok(RegisterResponse.from(seller));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<RegisterResponse> rejectSeller(
            @PathVariable Long id) {

        User seller = userService.reviewSeller(id, false);

        return ResponseEntity.ok(RegisterResponse.from(seller));
    }
}
