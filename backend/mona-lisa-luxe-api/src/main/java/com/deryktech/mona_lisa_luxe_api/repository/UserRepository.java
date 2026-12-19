package com.deryktech.mona_lisa_luxe_api.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.deryktech.mona_lisa_luxe_api.entity.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByEmailAndRole(String email, User.Role role);

    List<User> findByRoleAndAccountStatus(
        User.Role role,
        User.AccountStatus accountStatus
    );
    List<User> findByRole(User.Role role);
}