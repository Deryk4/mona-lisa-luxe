package com.deryktech.mona_lisa_luxe_api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.deryktech.mona_lisa_luxe_api.entity.StockAdjustment.AdjustmentReason;

public class StockAdjustmentRequest {

    @NotNull(message = "Adjustment reason is required.")
    private AdjustmentReason reason;

    @NotNull(message = "Quantity change is required.")
    private Integer quantityChange;

    @NotBlank(message = "Adjustment details are required.")
    @Size(max = 500, message = "Adjustment details cannot exceed 500 characters.")
    private String details;

    public AdjustmentReason getReason() {
        return reason;
    }

    public void setReason(AdjustmentReason reason) {
        this.reason = reason;
    }

    public Integer getQuantityChange() {
        return quantityChange;
    }

    public void setQuantityChange(Integer quantityChange) {
        this.quantityChange = quantityChange;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }
}
