package com.deryktech.mona_lisa_luxe_api.service;

import java.util.List;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.deryktech.mona_lisa_luxe_api.entity.SellerProfile;
import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.repository.SellerProfileRepository;
import com.deryktech.mona_lisa_luxe_api.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final SellerProfileRepository sellerProfileRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            SellerProfileRepository sellerProfileRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.sellerProfileRepository = sellerProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User registerUser(
            String fullName,
            String email,
            String phone,
            String password,
            User.Role role,
            String shopName,
            List<String> categories,
            String pickupLocation) {

        String normalizedEmail = email.trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new org.springframework.dao.DataIntegrityViolationException(
                "Email is already registered."
            );
        }

        if (role == null || role == User.Role.ADMIN) {
            throw new IllegalArgumentException("Invalid registration role.");
        }

        if (role == User.Role.SELLER) {
            if (shopName == null || shopName.isBlank()) {
                throw new IllegalArgumentException("Shop name is required.");
            }

            if (sellerProfileRepository.existsByShopNameIgnoreCase(shopName.trim())) {
                throw new IllegalArgumentException("Shop name is already registered.");
            }

            if (categories == null || categories.isEmpty()) {
                throw new IllegalArgumentException("At least one shop category is required.");
            }

            if (categories.size() > 10) {
                throw new IllegalArgumentException("A maximum of 10 shop categories is allowed.");
            }

            if (categories.stream().anyMatch(
                    category -> category == null
                        || category.isBlank()
                        || category.trim().length() > 100)) {
                throw new IllegalArgumentException("Shop categories must be valid.");
            }

            if (pickupLocation == null || pickupLocation.isBlank()) {
                throw new IllegalArgumentException("Pickup location is required.");
            }

            if (pickupLocation.trim().length() > 100) {
                throw new IllegalArgumentException("Pickup location cannot exceed 100 characters.");
            }
        }

        User user = new User();

        user.setFullName(fullName.trim());
        user.setEmail(normalizedEmail);
        user.setPhone(phone == null || phone.isBlank() ? null : phone.trim());
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);

        user.setAccountStatus(
            role == User.Role.SELLER
                ? User.AccountStatus.PENDING
                : User.AccountStatus.ACTIVE
        );

        User savedUser = userRepository.save(user);

        if (role == User.Role.SELLER) {
            SellerProfile profile = new SellerProfile();

            profile.setUser(savedUser);
            profile.setShopName(shopName.trim());
            profile.setCategories(
                categories.stream()
                    .map(String::trim)
                    .distinct()
                    .toList()
            );
            profile.setPickupLocation(pickupLocation.trim());

            sellerProfileRepository.save(profile);
        }

        return savedUser;
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email.trim().toLowerCase());
    }

    @Transactional(readOnly = true)
    public Optional<SellerProfile> findSellerProfile(String email) {
        return sellerProfileRepository.findByUser_Email(
            email.trim().toLowerCase()
        );
    }

    public List<User> getPendingSellers() {
        return userRepository.findByRoleAndAccountStatus(
            User.Role.SELLER,
            User.AccountStatus.PENDING
        );
    }

    @Transactional(readOnly = true)
    public List<User> getAllSellers() {
        return userRepository.findByRole(User.Role.SELLER);
    }

    @Transactional
    public User reviewSeller(Long sellerId, boolean approve) {

        User seller = userRepository.findById(sellerId)
            .orElseThrow(() -> new java.util.NoSuchElementException("Seller not found."));

        if (seller.getRole() != User.Role.SELLER) {
            throw new IllegalArgumentException("This account is not a seller.");
        }

        if (seller.getAccountStatus() != User.AccountStatus.PENDING) {
            throw new IllegalArgumentException("This seller account has already been reviewed.");
        }

        seller.setAccountStatus(
            approve
                ? User.AccountStatus.ACTIVE
                : User.AccountStatus.REJECTED
        );

        return userRepository.save(seller);
    }
    @Transactional
public User suspendSeller(Long sellerId) {

    User seller = userRepository.findById(sellerId)
        .orElseThrow(() -> new java.util.NoSuchElementException("Seller not found."));

    if (seller.getRole() != User.Role.SELLER) {
        throw new IllegalArgumentException("This account is not a seller.");
    }

    if (seller.getAccountStatus() != User.AccountStatus.ACTIVE) {
        throw new IllegalArgumentException("Only active sellers can be suspended.");
    }

    seller.setAccountStatus(User.AccountStatus.SUSPENDED);

    return userRepository.save(seller);
}

@Transactional
public User restoreSeller(Long sellerId) {

    User seller = userRepository.findById(sellerId)
        .orElseThrow(() -> new java.util.NoSuchElementException("Seller not found."));

    if (seller.getRole() != User.Role.SELLER) {
        throw new IllegalArgumentException("This account is not a seller.");
    }

    if (seller.getAccountStatus() != User.AccountStatus.SUSPENDED) {
        throw new IllegalArgumentException("Only suspended sellers can be restored.");
    }

    seller.setAccountStatus(User.AccountStatus.ACTIVE);

    return userRepository.save(seller);
}

}