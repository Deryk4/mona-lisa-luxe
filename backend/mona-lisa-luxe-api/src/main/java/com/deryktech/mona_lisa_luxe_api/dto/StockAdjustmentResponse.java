package com.deryktech.mona_lisa_luxe_api.dto;

import java.time.LocalDateTime;

import com.deryktech.mona_lisa_luxe_api.entity.StockAdjustment;

public class StockAdjustmentResponse {

    private Long id;
    private Long productId;
    private String productName;
    private String reason;
    private Integer quantityChange;
    private Integer previousStock;
    private Integer newStock;
    private String details;
    private LocalDateTime createdAt;

    public static StockAdjustmentResponse from(StockAdjustment adjustment) {

        StockAdjustmentResponse response = new StockAdjustmentResponse();

        response.setId(adjustment.getId());
        response.setProductId(adjustment.getProduct().getId());
        response.setProductName(adjustment.getProduct().getName());
        response.setReason(adjustment.getReason().name());
        response.setQuantityChange(adjustment.getQuantityChange());
        response.setPreviousStock(adjustment.getPreviousStock());
        response.setNewStock(adjustment.getNewStock());
        response.setDetails(adjustment.getDetails());
        response.setCreatedAt(adjustment.getCreatedAt());

        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public Integer getQuantityChange() {
        return quantityChange;
    }

    public void setQuantityChange(Integer quantityChange) {
        this.quantityChange = quantityChange;
    }

    public Integer getPreviousStock() {
        return previousStock;
    }

    public void setPreviousStock(Integer previousStock) {
        this.previousStock = previousStock;
    }

    public Integer getNewStock() {
        return newStock;
    }

    public void setNewStock(Integer newStock) {
        this.newStock = newStock;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}