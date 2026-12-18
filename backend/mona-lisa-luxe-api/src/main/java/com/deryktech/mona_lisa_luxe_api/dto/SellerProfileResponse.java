package com.deryktech.mona_lisa_luxe_api.dto;

import java.time.Instant;
import java.util.List;

import com.deryktech.mona_lisa_luxe_api.entity.SellerProfile;

public record SellerProfileResponse(
    Long id,
    Long userId,
    String shopName,
    List<String> categories,
    String pickupLocation,
    Instant createdAt,
    Instant updatedAt
) {
    public static SellerProfileResponse from(SellerProfile profile) {
        return new SellerProfileResponse(
            profile.getId(),
            profile.getUser().getId(),
            profile.getShopName(),
            profile.getCategories(),
            profile.getPickupLocation(),
            profile.getCreatedAt(),
            profile.getUpdatedAt()
        );
    }
}