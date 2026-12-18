package com.deryktech.mona_lisa_luxe_api.service;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.deryktech.mona_lisa_luxe_api.dto.LoginResponse;
import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.repository.UserRepository;

@Service
public class AuthenticationService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthenticationService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public LoginResponse login(String email, String password) {

        User user = userRepository.findByEmail(email.trim().toLowerCase())
            .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

       if (user.getAccountStatus() == User.AccountStatus.PENDING) {
            throw new DisabledException("Your seller application is awaiting administrator approval.");
        }

        if (user.getAccountStatus() == User.AccountStatus.SUSPENDED
                || user.getAccountStatus() == User.AccountStatus.REJECTED) {
            throw new DisabledException("This account is not permitted to log in.");
        }
        String token = jwtService.generateToken(user);

        return new LoginResponse(
            token,
            "Bearer",
            jwtService.getExpirationInSeconds(),
            LoginResponse.UserDetails.from(user)
        );
    }
}