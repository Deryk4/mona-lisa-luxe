package com.deryktech.mona_lisa_luxe_api.service;

import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.deryktech.mona_lisa_luxe_api.dto.StockAdjustmentRequest;
import com.deryktech.mona_lisa_luxe_api.dto.StockAdjustmentResponse;
import com.deryktech.mona_lisa_luxe_api.entity.Product;
import com.deryktech.mona_lisa_luxe_api.entity.StockAdjustment;
import com.deryktech.mona_lisa_luxe_api.entity.StockAdjustment.AdjustmentReason;
import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.repository.ProductRepository;
import com.deryktech.mona_lisa_luxe_api.repository.StockAdjustmentRepository;

@Service
public class StockAdjustmentService {

    private final StockAdjustmentRepository adjustmentRepository;
    private final ProductRepository productRepository;
    private final UserService userService;

    public StockAdjustmentService(
            StockAdjustmentRepository adjustmentRepository,
            ProductRepository productRepository,
            UserService userService) {
        this.adjustmentRepository = adjustmentRepository;
        this.productRepository = productRepository;
        this.userService = userService;
    }

    @Transactional
    public StockAdjustmentResponse adjustStock(
            String sellerEmail,
            Long productId,
            StockAdjustmentRequest request) {

        User seller = userService.findByEmail(sellerEmail)
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Seller account not found."
            ));

        if (seller.getRole() != User.Role.SELLER
                || seller.getAccountStatus() != User.AccountStatus.ACTIVE) {
            throw new AccessDeniedException(
                "Only approved sellers can adjust stock."
            );
        }

        Product product = productRepository.findByIdForUpdate(productId)
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Product not found."
            ));

        if (!product.getSeller().getId().equals(seller.getId())) {
            throw new AccessDeniedException(
                "You cannot adjust stock for another seller's product."
            );
        }

        if (product.isRemoved()) {
            throw new IllegalArgumentException(
                "Stock cannot be adjusted for a removed product."
            );
        }

        int quantityChange = request.getQuantityChange();

        if (quantityChange == 0) {
            throw new IllegalArgumentException(
                "Stock adjustment quantity cannot be zero."
            );
        }

        AdjustmentReason reason = request.getReason();

        if (reason == AdjustmentReason.RESTOCK && quantityChange < 0) {
            throw new IllegalArgumentException(
                "Restock adjustments must increase stock."
            );
        }

        if ((reason == AdjustmentReason.STALL_SALE
                || reason == AdjustmentReason.DAMAGED_GOODS)
                && quantityChange > 0) {
            throw new IllegalArgumentException(
                "Stall sale and damaged goods adjustments must decrease stock."
            );
        }

        int previousStock = product.getStock();
        int newStock;

        try {
            newStock = Math.addExact(previousStock, quantityChange);
        } catch (ArithmeticException exception) {
            throw new IllegalArgumentException(
                "Stock adjustment exceeds the supported quantity."
            );
        }

        if (newStock < 0) {
            throw new IllegalArgumentException(
                "Insufficient stock for this adjustment."
            );
        }

        product.setStock(newStock);
        productRepository.save(product);

        StockAdjustment adjustment = new StockAdjustment();

        adjustment.setProduct(product);
        adjustment.setSeller(seller);
        adjustment.setReason(reason);
        adjustment.setQuantityChange(quantityChange);
        adjustment.setPreviousStock(previousStock);
        adjustment.setNewStock(newStock);
        adjustment.setDetails(request.getDetails().trim());

        return StockAdjustmentResponse.from(
            adjustmentRepository.save(adjustment)
        );
    }

    @Transactional(readOnly = true)
    public List<StockAdjustmentResponse> getProductHistory(
            String sellerEmail,
            Long productId) {

        User seller = userService.findByEmail(sellerEmail)
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Seller account not found."
            ));

        if (seller.getRole() != User.Role.SELLER) {
            throw new AccessDeniedException(
                "Only sellers can view stock history."
            );
        }

        if (!productRepository.existsByIdAndSeller_Id(
                productId,
                seller.getId())) {
            throw new java.util.NoSuchElementException(
                "Product not found."
            );
        }

        return adjustmentRepository
            .findByProduct_IdAndSeller_IdOrderByCreatedAtDesc(
                productId,
                seller.getId()
            )
            .stream()
            .map(StockAdjustmentResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<StockAdjustmentResponse> getSellerHistory(String sellerEmail) {

        User seller = userService.findByEmail(sellerEmail)
            .orElseThrow(() -> new java.util.NoSuchElementException(
                "Seller account not found."
            ));

        if (seller.getRole() != User.Role.SELLER) {
            throw new AccessDeniedException(
                "Only sellers can view stock history."
            );
        }

        return adjustmentRepository
            .findBySeller_IdOrderByCreatedAtDesc(seller.getId())
            .stream()
            .map(StockAdjustmentResponse::from)
            .toList();
    }
}