package com.deryktech.mona_lisa_luxe_api.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.deryktech.mona_lisa_luxe_api.dto.StockAdjustmentRequest;
import com.deryktech.mona_lisa_luxe_api.dto.StockAdjustmentResponse;
import com.deryktech.mona_lisa_luxe_api.service.StockAdjustmentService;

@RestController
@RequestMapping("/api/seller/stock")
public class SellerStockController {

    private final StockAdjustmentService stockAdjustmentService;

    public SellerStockController(
            StockAdjustmentService stockAdjustmentService) {
        this.stockAdjustmentService = stockAdjustmentService;
    }

    @PostMapping("/products/{productId}/adjustments")
    public ResponseEntity<StockAdjustmentResponse> adjustStock(
            @PathVariable Long productId,
            @Valid @RequestBody StockAdjustmentRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
            stockAdjustmentService.adjustStock(
                authentication.getName(),
                productId,
                request
            )
        );
    }

    @GetMapping("/products/{productId}/history")
    public ResponseEntity<List<StockAdjustmentResponse>> getProductHistory(
            @PathVariable Long productId,
            Authentication authentication) {

        return ResponseEntity.ok(
            stockAdjustmentService.getProductHistory(
                authentication.getName(),
                productId
            )
        );
    }

    @GetMapping("/history")
    public ResponseEntity<List<StockAdjustmentResponse>> getSellerHistory(
            Authentication authentication) {

        return ResponseEntity.ok(
            stockAdjustmentService.getSellerHistory(
                authentication.getName()
            )
        );
    }
}
