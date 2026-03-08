package org.example.socialmediabe.utils;

import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.entity.enumeration.Role;
import org.example.socialmediabe.entity.enumeration.UserStatus;
import org.example.socialmediabe.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.email}")
    private String adminEmail;

    @Value("${admin.password}")
    private String adminPassword;

    public AdminInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        boolean exists = userRepository.findByEmail(adminEmail) != null;
        if (!exists) {
            User admin = User.builder()
                    .fullName("Admin")
                    .email(adminEmail)
                    .username("admin")
                    .password(passwordEncoder.encode(adminPassword))
                    .role(Role.ADMIN)
                    .status(UserStatus.ONLINE)
                    .build();
            userRepository.save(admin);
            System.out.println("✅ Admin account created.");
        } else {
            System.out.println("ℹ️ Admin account already exists.");
        }
    }
}