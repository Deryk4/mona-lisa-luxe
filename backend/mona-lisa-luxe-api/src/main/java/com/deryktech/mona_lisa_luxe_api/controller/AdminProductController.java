package com.deryktech.mona_lisa_luxe_api.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.deryktech.mona_lisa_luxe_api.dto.ProductRemovalRequest;
import com.deryktech.mona_lisa_luxe_api.dto.ProductResponse;
import com.deryktech.mona_lisa_luxe_api.service.ProductService;

@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    private final ProductService productService;

    public AdminProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    @GetMapping("/pending")
    public ResponseEntity<List<ProductResponse>> getPendingProducts() {

        return ResponseEntity.ok(
            productService.getPendingProducts()
        );
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<ProductResponse> approveProduct(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            productService.reviewProduct(id, true)
        );
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<ProductResponse> rejectProduct(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            productService.reviewProduct(id, false)
        );
    }

    @PatchMapping("/{id}/feature")
    public ResponseEntity<ProductResponse> featureProduct(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            productService.setProductFeatured(id, true)
        );
    }

    @PatchMapping("/{id}/unfeature")
    public ResponseEntity<ProductResponse> unfeatureProduct(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            productService.setProductFeatured(id, false)
        );
    }

    @PatchMapping("/{id}/remove")
    public ResponseEntity<ProductResponse> removeProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRemovalRequest request) {

        return ResponseEntity.ok(
            productService.removeProduct(id, request.getReason())
        );
    }

    @PatchMapping("/{id}/restore")
    public ResponseEntity<ProductResponse> restoreProduct(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            productService.restoreProduct(id)
        );
    }
}