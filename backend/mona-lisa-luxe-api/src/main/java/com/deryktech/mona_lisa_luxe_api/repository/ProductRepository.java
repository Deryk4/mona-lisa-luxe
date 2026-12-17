package com.deryktech.mona_lisa_luxe_api.repository;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.deryktech.mona_lisa_luxe_api.entity.Product;
import com.deryktech.mona_lisa_luxe_api.entity.Product.ProductStatus;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByStatusAndRemovedFalse(ProductStatus status);

    List<Product> findByStatusAndRemovedFalseAndStockGreaterThan(
        ProductStatus status,
        Integer stock
    );

    List<Product> findByStatusAndFeaturedTrueAndRemovedFalseAndStockGreaterThan(
        ProductStatus status,
        Integer stock
    );

    List<Product> findBySeller_Id(Long sellerId);

    List<Product> findBySeller_IdAndRemovedFalse(Long sellerId);

    List<Product> findBySeller_IdAndStatusAndRemovedFalse(
        Long sellerId,
        ProductStatus status
    );

    boolean existsByIdAndSeller_Id(Long productId, Long sellerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);
}