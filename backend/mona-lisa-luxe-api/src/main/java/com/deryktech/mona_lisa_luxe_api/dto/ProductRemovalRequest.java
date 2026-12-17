package com.deryktech.mona_lisa_luxe_api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ProductRemovalRequest {

    @NotBlank(message = "A removal reason is required.")
    @Size(max = 1000, message = "Removal reason cannot exceed 1000 characters.")
    private String reason;

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}