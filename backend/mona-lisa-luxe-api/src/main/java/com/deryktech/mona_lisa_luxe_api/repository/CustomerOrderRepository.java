package com.deryktech.mona_lisa_luxe_api.repository;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.deryktech.mona_lisa_luxe_api.entity.CustomerOrder;

@Repository
public interface CustomerOrderRepository
        extends JpaRepository<CustomerOrder, Long> {

    List<CustomerOrder> findByCustomer_IdOrderByCreatedAtDesc(Long customerId);

    List<CustomerOrder> findBySeller_IdOrderByCreatedAtDesc(Long sellerId);

    List<CustomerOrder> findBySeller_IdAndStatusOrderByCreatedAtDesc(
        Long sellerId,
        CustomerOrder.OrderStatus status
    );

    boolean existsByIdAndCustomer_Id(Long orderId, Long customerId);

    boolean existsByIdAndSeller_Id(Long orderId, Long sellerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM CustomerOrder o WHERE o.id = :id")
    Optional<CustomerOrder> findByIdForUpdate(@Param("id") Long id);
}