package com.deryktech.mona_lisa_luxe_api.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.deryktech.mona_lisa_luxe_api.dto.ProductRequest;
import com.deryktech.mona_lisa_luxe_api.dto.ProductResponse;
import com.deryktech.mona_lisa_luxe_api.service.ProductService;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(
            @Valid @RequestBody ProductRequest request,
            Authentication authentication) {

        ProductResponse product = productService.createProduct(
            authentication.getName(),
            request
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(product);
    }

    @GetMapping("/my-products")
    public ResponseEntity<List<ProductResponse>> getMyProducts(
            Authentication authentication) {

        return ResponseEntity.ok(
            productService.getSellerProducts(authentication.getName())
        );
    }

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getMarketplaceProducts() {

        return ResponseEntity.ok(
            productService.getMarketplaceProducts()
        );
    }

    @GetMapping("/featured")
    public ResponseEntity<List<ProductResponse>> getFeaturedProducts() {

        return ResponseEntity.ok(
            productService.getFeaturedProducts()
        );
    }
}
