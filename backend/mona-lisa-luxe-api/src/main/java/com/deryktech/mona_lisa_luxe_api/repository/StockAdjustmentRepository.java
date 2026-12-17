package com.deryktech.mona_lisa_luxe_api.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.deryktech.mona_lisa_luxe_api.entity.StockAdjustment;

@Repository
public interface StockAdjustmentRepository
        extends JpaRepository<StockAdjustment, Long> {

    List<StockAdjustment> findByProduct_IdOrderByCreatedAtDesc(Long productId);

    List<StockAdjustment> findBySeller_IdOrderByCreatedAtDesc(Long sellerId);

    List<StockAdjustment> findByProduct_IdAndSeller_IdOrderByCreatedAtDesc(
        Long productId,
        Long sellerId
    );
}
