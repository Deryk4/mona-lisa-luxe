package com.deryktech.mona_lisa_luxe_api.config;

import java.io.IOException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.deryktech.mona_lisa_luxe_api.entity.User;
import com.deryktech.mona_lisa_luxe_api.repository.UserRepository;
import com.deryktech.mona_lisa_luxe_api.service.JwtService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger logger =
        LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authorizationHeader =
            request.getHeader(HttpHeaders.AUTHORIZATION);

        if (authorizationHeader == null
                || !authorizationHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authorizationHeader.substring(7);

        try {
            String email = jwtService.extractUsername(token);

            if (email != null
                    && SecurityContextHolder.getContext().getAuthentication() == null) {

                User user = userRepository.findByEmail(email).orElse(null);

                if (user != null
                        && (user.getAccountStatus() == User.AccountStatus.ACTIVE
                        || user.getAccountStatus() == User.AccountStatus.PENDING)
                        && jwtService.isTokenValid(token, user.getEmail())) {

                    UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                            user.getEmail(),
                            null,
                            java.util.List.of(
                                new SimpleGrantedAuthority(
                                    "ROLE_" + user.getRole().name()
                                )
                            )
                        );

                    SecurityContextHolder.getContext()
                        .setAuthentication(authentication);

                    logger.info(
                        "JWT authenticated request: path={}, role={}",
                        request.getRequestURI(),
                        user.getRole()
                    );
                } else {
                    logger.warn(
                        "JWT authentication rejected: path={}, userFound={}, status={}",
                        request.getRequestURI(),
                        user != null,
                        user == null ? "UNKNOWN" : user.getAccountStatus()
                    );
                }
            }

        } catch (RuntimeException exception) {
            SecurityContextHolder.clearContext();

            logger.error(
                "JWT processing failed for path={}: {}",
                request.getRequestURI(),
                exception.getMessage()
            );
        }

        filterChain.doFilter(request, response);
    }
}