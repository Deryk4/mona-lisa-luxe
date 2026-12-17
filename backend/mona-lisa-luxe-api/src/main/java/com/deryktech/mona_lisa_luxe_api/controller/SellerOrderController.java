package com.deryktech.mona_lisa_luxe_api.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.deryktech.mona_lisa_luxe_api.dto.OrderResponse;
import com.deryktech.mona_lisa_luxe_api.service.OrderService;

@RestController
@RequestMapping("/api/seller/orders")
public class SellerOrderController {

    private final OrderService orderService;

    public SellerOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ResponseEntity<List<OrderResponse>> getMyOrders(
            Authentication authentication) {

        return ResponseEntity.ok(
            orderService.getSellerOrders(authentication.getName())
        );
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<OrderResponse> approveOrder(
            @PathVariable Long id,
            Authentication authentication) {

        return ResponseEntity.ok(
            orderService.approveOrder(authentication.getName(), id)
        );
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<OrderResponse> rejectOrder(
            @PathVariable Long id,
            Authentication authentication) {

        return ResponseEntity.ok(
            orderService.rejectOrder(authentication.getName(), id)
        );
    }
}