package com.deryktech.mona_lisa_luxe_api.dto;

import java.util.List;

public record PublicShopResponse(
    Long sellerId,
    String shopName,
    String sellerName,
    List<String> categories,
    String pickupLocation
) {}