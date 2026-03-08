package org.example.socialmediabe.controller;

import org.example.socialmediabe.dto.request.ForgotPasswordRequest;
import org.example.socialmediabe.dto.request.LoginRequest;
import org.example.socialmediabe.dto.request.RegisterRequest;
import org.example.socialmediabe.dto.request.ResetPasswordRequest;
import org.example.socialmediabe.dto.response.AuthResponse;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.service.AuthService;
import org.example.socialmediabe.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {


    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            authService.register(request);
        } catch (AppException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
        return ResponseEntity.ok().body("Đăng ký user thành công !");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        AuthResponse authResponse;
        try {
            authResponse = authService.login(request);
        } catch (AppException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestHeader("Authorization") String token) {
        authService.logout(token);
        return ResponseEntity.ok("Đăng xuất thành công!");
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestParam String email) {
        try {
            authService.forgotPassword(email);
        } catch (AppException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
        return ResponseEntity.ok("Vui lòng kiểm tra email để đặt lại mật khẩu!");
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        try {
            authService.resetPassword(request);
        } catch (AppException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
        return ResponseEntity.ok("Mật khẩu đã được đặt lại thành công!");
    }
}
