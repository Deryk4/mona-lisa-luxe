package com.deryktech.mona_lisa_luxe_api.dto;

import java.time.Instant;

import com.deryktech.mona_lisa_luxe_api.entity.User;

public record RegisterResponse(
    Long id,
    String fullName,
    String email,
    String phone,
    User.Role role,
    User.AccountStatus accountStatus,
    Instant createdAt
) {

    public static RegisterResponse from(User user) {
        return new RegisterResponse(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getPhone(),
            user.getRole(),
            user.getAccountStatus(),
            user.getCreatedAt()
        );
    }
}
