package com.deryktech.mona_lisa_luxe_api.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.deryktech.mona_lisa_luxe_api.entity.SellerProfile;

public interface SellerProfileRepository extends JpaRepository<SellerProfile, Long> {

    @EntityGraph(attributePaths = "categories")
    Optional<SellerProfile> findByUser_Id(Long userId);

    @EntityGraph(attributePaths = "categories")
    Optional<SellerProfile> findByUser_Email(String email);

    List<SellerProfile> findByUser_IdIn(List<Long> userIds);

    boolean existsByShopNameIgnoreCase(String shopName);
}
