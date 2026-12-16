package com.deryktech.mona_lisa_luxe_api.service;

import java.util.List;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User registerUser(
            String fullName,
            String email,
            String phone,
            String password,
            User.Role role) {

        String normalizedEmail = email.trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new org.springframework.dao.DataIntegrityViolationException(
                "Email is already registered."
            );
        }

        if (role == null || role == User.Role.ADMIN) {
            throw new IllegalArgumentException("Invalid registration role.");
        }

        User user = new User();

        user.setFullName(fullName);
        user.setEmail(normalizedEmail);
        user.setPhone(phone);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);

        user.setAccountStatus(
            role == User.Role.SELLER
                ? User.AccountStatus.PENDING
                : User.AccountStatus.ACTIVE
        );

        return userRepository.save(user);
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email.trim().toLowerCase());
    }

    public List<User> getPendingSellers() {
        return userRepository.findByRoleAndAccountStatus(
            User.Role.SELLER,
            User.AccountStatus.PENDING
        );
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
}