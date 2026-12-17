package com.deryktech.mona_lisa_luxe_api.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.deryktech.mona_lisa_luxe_api.dto.OrderRequest;
import com.deryktech.mona_lisa_luxe_api.dto.OrderResponse;
import com.deryktech.mona_lisa_luxe_api.entity.CustomerOrder;
import com.deryktech.mona_lisa_luxe_api.entity.Product;
import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.repository.CustomerOrderRepository;
import com.deryktech.mona_lisa_luxe_api.repository.ProductRepository;
import com.deryktech.mona_lisa_luxe_api.repository.UserRepository;

@Service
public class OrderService {

    private final CustomerOrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderService(
            CustomerOrderRepository orderRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public OrderResponse createOrder(String customerEmail, OrderRequest request) {
        User customer = userRepository.findByEmail(customerEmail)
            .orElseThrow(() -> new IllegalArgumentException("Customer not found"));

        if (customer.getRole() != User.Role.CUSTOMER
                || customer.getAccountStatus() != User.AccountStatus.ACTIVE) {
            throw new AccessDeniedException("Only active customers can place orders");
        }

        Product product = productRepository.findByIdForUpdate(request.getProductId())
            .orElseThrow(() -> new IllegalArgumentException("Product not found"));

        if (product.getStatus() != Product.ProductStatus.APPROVED
                || product.isRemoved()
                || product.getStock() <= 0
                || product.getSeller().getAccountStatus() != User.AccountStatus.ACTIVE) {
            throw new IllegalArgumentException("This product is not available");
        }

        if (product.getSeller().getId().equals(customer.getId())) {
            throw new AccessDeniedException("You cannot order your own product");
        }

        if (request.getQuantity() > product.getStock()) {
            throw new IllegalArgumentException("Requested quantity exceeds available stock");
        }

        CustomerOrder order = new CustomerOrder();
        order.setCustomer(customer);
        order.setSeller(product.getSeller());
        order.setProduct(product);
        order.setQuantity(request.getQuantity());
        order.setUnitPrice(product.getPrice());
        order.setTotalPrice(
            product.getPrice().multiply(BigDecimal.valueOf(request.getQuantity()))
        );
        order.setStatus(CustomerOrder.OrderStatus.PENDING);

        return OrderResponse.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getCustomerOrders(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
            .orElseThrow(() -> new IllegalArgumentException("Customer not found"));

        if (customer.getRole() != User.Role.CUSTOMER) {
            throw new AccessDeniedException("Customer access required");
        }

        return orderRepository
            .findByCustomer_IdOrderByCreatedAtDesc(customer.getId())
            .stream()
            .map(OrderResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getSellerOrders(String sellerEmail) {
        User seller = userRepository.findByEmail(sellerEmail)
            .orElseThrow(() -> new IllegalArgumentException("Seller not found"));

        if (seller.getRole() != User.Role.SELLER) {
            throw new AccessDeniedException("Seller access required");
        }

        return orderRepository
            .findBySeller_IdOrderByCreatedAtDesc(seller.getId())
            .stream()
            .map(OrderResponse::from)
            .toList();
    }

    @Transactional
    public OrderResponse approveOrder(String sellerEmail, Long orderId) {
        return reviewOrder(sellerEmail, orderId, CustomerOrder.OrderStatus.APPROVED);
    }

    @Transactional
    public OrderResponse rejectOrder(String sellerEmail, Long orderId) {
        return reviewOrder(sellerEmail, orderId, CustomerOrder.OrderStatus.REJECTED);
    }

    private OrderResponse reviewOrder(
            String sellerEmail,
            Long orderId,
            CustomerOrder.OrderStatus decision) {

        User seller = userRepository.findByEmail(sellerEmail)
            .orElseThrow(() -> new IllegalArgumentException("Seller not found"));

        if (seller.getRole() != User.Role.SELLER
                || seller.getAccountStatus() != User.AccountStatus.ACTIVE) {
            throw new AccessDeniedException("Only active sellers can review orders");
        }

        CustomerOrder order = orderRepository.findByIdForUpdate(orderId)
            .orElseThrow(() -> new IllegalArgumentException("Order not found"));

        if (!order.getSeller().getId().equals(seller.getId())) {
            throw new AccessDeniedException("You cannot review this order");
        }

        if (order.getStatus() != CustomerOrder.OrderStatus.PENDING) {
            throw new IllegalArgumentException("This order has already been reviewed");
        }

        if (decision == CustomerOrder.OrderStatus.APPROVED) {
            Product product = productRepository.findByIdForUpdate(
                order.getProduct().getId()
            ).orElseThrow(() -> new IllegalArgumentException("Product not found"));

            if (product.getStatus() != Product.ProductStatus.APPROVED
                    || product.isRemoved()
                    || product.getSeller().getAccountStatus() != User.AccountStatus.ACTIVE) {
                throw new IllegalArgumentException("This product is no longer available");
            }

            if (product.getStock() < order.getQuantity()) {
                throw new IllegalArgumentException("Insufficient stock to approve this order");
            }

            product.setStock(product.getStock() - order.getQuantity());
            productRepository.save(product);
        }

        order.setStatus(decision);
        order.setReviewedAt(LocalDateTime.now());

        return OrderResponse.from(orderRepository.save(order));
    }
}
