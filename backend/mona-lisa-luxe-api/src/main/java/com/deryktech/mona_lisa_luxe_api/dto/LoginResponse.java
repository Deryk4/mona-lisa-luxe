package com.deryktech.mona_lisa_luxe_api.dto;

import com.deryktech.mona_lisa_luxe_api.entity.User;

public record LoginResponse(
    String accessToken,
    String tokenType,
    long expiresIn,
    UserDetails user
) {

    public record UserDetails(
        Long id,
        String fullName,
        String email,
        String phone,
        User.Role role,
        User.AccountStatus accountStatus
    ) {
        public static UserDetails from(User user) {
            return new UserDetails(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getAccountStatus()
            );
        }
    }
}