package com.deryktech.mona_lisa_luxe_api.dto;

import java.time.Instant;
import java.util.List;

import com.deryktech.mona_lisa_luxe_api.entity.SellerProfile;
import com.deryktech.mona_lisa_luxe_api.entity.User;

public record SellerApplicationResponse(
    Long id,
    String fullName,
    String email,
    String phone,
    User.AccountStatus accountStatus,
    String shopName,
    List<String> categories,
    String pickupLocation,
    Instant createdAt
) {
    public static SellerApplicationResponse from(
            User user,
            SellerProfile profile) {

        return new SellerApplicationResponse(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getPhone(),
            user.getAccountStatus(),
            profile == null ? null : profile.getShopName(),
            profile == null ? List.of() : profile.getCategories(),
            profile == null ? null : profile.getPickupLocation(),
            user.getCreatedAt()
        );
    }
}