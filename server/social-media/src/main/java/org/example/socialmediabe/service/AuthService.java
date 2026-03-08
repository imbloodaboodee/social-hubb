package org.example.socialmediabe.service;

import org.example.socialmediabe.dto.request.*;
import org.example.socialmediabe.dto.response.AuthResponse;
import org.example.socialmediabe.exception.AppException;

public interface AuthService {

    void register(RegisterRequest request) throws AppException;

    AuthResponse login(LoginRequest request) throws AppException;

    void logout(String token);

    void forgotPassword(String email) throws AppException;

    void resetPassword(ResetPasswordRequest request) throws AppException;
}