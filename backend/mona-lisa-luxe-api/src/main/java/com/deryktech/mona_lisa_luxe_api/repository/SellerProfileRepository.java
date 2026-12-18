package com.deryktech.mona_lisa_luxe_api.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.deryktech.mona_lisa_luxe_api.entity.SellerProfile;

public interface SellerProfileRepository extends JpaRepository<SellerProfile, Long> {

    Optional<SellerProfile> findByUser_Id(Long userId);

    Optional<SellerProfile> findByUser_Email(String email);

    boolean existsByShopNameIgnoreCase(String shopName);
}