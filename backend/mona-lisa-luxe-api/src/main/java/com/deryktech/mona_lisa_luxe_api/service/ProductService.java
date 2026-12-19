package com.deryktech.mona_lisa_luxe_api.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.deryktech.mona_lisa_luxe_api.dto.ProductRequest;
import com.deryktech.mona_lisa_luxe_api.dto.ProductResponse;
import com.deryktech.mona_lisa_luxe_api.entity.Product;
import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.repository.ProductRepository;
import com.deryktech.mona_lisa_luxe_api.repository.SellerProfileRepository;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final UserService userService;
    private final SellerProfileRepository sellerProfileRepository;

    public ProductService(
            ProductRepository productRepository,
            UserService userService,
            SellerProfileRepository sellerProfileRepository) {
        this.productRepository = productRepository;
        this.userService = userService;
        this.sellerProfileRepository = sellerProfileRepository;
    }
    @Transactional
    public ProductResponse createProduct(
            String sellerEmail,
            ProductRequest request) {

        User seller = userService.findByEmail(sellerEmail)
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Seller account not found."
            ));

        if (seller.getRole() != User.Role.SELLER
                || seller.getAccountStatus() != User.AccountStatus.ACTIVE) {
            throw new AccessDeniedException(
                "Only approved sellers can create products."
            );
        }

        Product product = new Product();

        product.setName(request.getName().trim());
        product.setPrice(request.getPrice());
        product.setCategory(request.getCategory().trim());
        product.setDescription(request.getDescription());
        product.setStock(request.getStock());
        product.setImageUrl(request.getImageUrl());
        String shopName = sellerProfileRepository.findByUser_Id(seller.getId())
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Seller profile not found."
            ))
            .getShopName();

        product.setShopName(shopName);
        product.setSeller(seller);
        product.setStatus(Product.ProductStatus.PENDING);

        Product savedProduct = productRepository.save(product);

        return ProductResponse.from(savedProduct);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getSellerProducts(String sellerEmail) {

        User seller = userService.findByEmail(sellerEmail)
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Seller account not found."
            ));

        if (seller.getRole() != User.Role.SELLER) {
            throw new AccessDeniedException("Only sellers can view seller products.");
        }

        return productRepository.findBySeller_Id(seller.getId())
            .stream()
            .map(ProductResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll().stream()
            .map(ProductResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getPendingProducts() {

        return productRepository.findByStatusAndRemovedFalse(
                Product.ProductStatus.PENDING
            )
            .stream()
            .map(ProductResponse::from)
            .toList();
    }

    @Transactional
    public ProductResponse reviewProduct(Long productId, boolean approve) {

        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Product not found."
            ));

        if (product.isRemoved()) {
            throw new IllegalArgumentException(
                "Removed products cannot be reviewed."
            );
        }

        if (product.getStatus() != Product.ProductStatus.PENDING) {
            throw new IllegalArgumentException(
                "This product has already been reviewed."
            );
        }

        if (approve
                && product.getSeller().getAccountStatus() != User.AccountStatus.ACTIVE) {
            throw new IllegalArgumentException(
                "Products from unapproved or inactive sellers cannot be approved."
            );
        }

        product.setStatus(
            approve
                ? Product.ProductStatus.APPROVED
                : Product.ProductStatus.REJECTED
        );

        product.setReviewedAt(LocalDateTime.now());

        return ProductResponse.from(productRepository.save(product));
    }
    @Transactional
    public ProductResponse setProductFeatured(Long productId, boolean featured) {

        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Product not found."
            ));

        if (product.isRemoved()) {
            throw new IllegalArgumentException(
                "Removed products cannot be featured."
            );
        }

        if (product.getStatus() != Product.ProductStatus.APPROVED) {
            throw new IllegalArgumentException(
                "Only approved products can be featured."
            );
        }

        if (product.getSeller().getAccountStatus() != User.AccountStatus.ACTIVE) {
            throw new IllegalArgumentException(
                "Products from inactive sellers cannot be featured."
            );
        }

        product.setFeatured(featured);

        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public ProductResponse removeProduct(Long productId, String reason) {

        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Product not found."
            ));

        if (product.isRemoved()) {
            throw new IllegalArgumentException(
                "This product has already been removed."
            );
        }

        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException(
                "A removal reason is required."
            );
        }

        if (reason.trim().length() > 1000) {
            throw new IllegalArgumentException(
                "Removal reason cannot exceed 1000 characters."
            );
        }

        product.setRemoved(true);
        product.setFeatured(false);
        product.setRemovalReason(reason.trim());

        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public ProductResponse restoreProduct(Long productId) {

        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Product not found."
            ));

        if (!product.isRemoved()) {
            throw new IllegalArgumentException(
                "This product has not been removed."
            );
        }

        product.setRemoved(false);
        product.setRemovalReason(null);

        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getMarketplaceProducts() {
        return mapMarketplaceProducts(
            productRepository.findByStatusAndRemovedFalseAndStockGreaterThan(
                Product.ProductStatus.APPROVED, 0
            )
        );
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getFeaturedProducts() {
        return mapMarketplaceProducts(
            productRepository.findByStatusAndFeaturedTrueAndRemovedFalseAndStockGreaterThan(
                Product.ProductStatus.APPROVED, 0
            )
        );
    }

    private List<ProductResponse> mapMarketplaceProducts(List<Product> products) {
        List<Product> activeProducts = products.stream()
            .filter(product ->
                product.getSeller().getAccountStatus() == User.AccountStatus.ACTIVE
            )
            .toList();

        List<Long> sellerIds = activeProducts.stream()
            .map(product -> product.getSeller().getId())
            .distinct()
            .toList();

        if (sellerIds.isEmpty()) {
            return List.of();
        }

        var profiles = sellerProfileRepository.findByUser_IdIn(sellerIds)
            .stream()
            .collect(java.util.stream.Collectors.toMap(
                profile -> profile.getUser().getId(),
                profile -> profile
            ));

        return activeProducts.stream()
            .map(product -> {
                ProductResponse response = ProductResponse.from(product);
                var profile = profiles.get(product.getSeller().getId());
                if (profile != null) {
                    response.setPickupLocation(profile.getPickupLocation());
                }
                return response;
            })
            .toList();
    }
}
