package org.example.socialmediabe.repository;

import org.example.socialmediabe.entity.Token;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TokenRepository extends JpaRepository<Token, Long> {
    Token findByResetToken(String resetToken);
}
