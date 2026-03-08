package org.example.socialmediabe.service.impl;

import org.example.socialmediabe.dto.request.ForgotPasswordRequest;
import org.example.socialmediabe.dto.request.LoginRequest;
import org.example.socialmediabe.dto.request.RegisterRequest;
import org.example.socialmediabe.dto.request.ResetPasswordRequest;
import org.example.socialmediabe.dto.response.AuthResponse;
import org.example.socialmediabe.dto.response.UserResponse;
import org.example.socialmediabe.entity.Token;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.entity.enumeration.Role;
import org.example.socialmediabe.entity.enumeration.UserStatus;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.mapper.UserMapper;
import org.example.socialmediabe.repository.TokenRepository;
import org.example.socialmediabe.repository.UserRepository;
import org.example.socialmediabe.security.CustomUserDetailService;
import org.example.socialmediabe.service.AuthService;
import org.example.socialmediabe.utils.EmailService;
import org.example.socialmediabe.utils.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;

    private final TokenRepository tokenRepository;

    private final PasswordEncoder passwordEncoder;

    private final AuthenticationManager authenticationManager;

    private final JwtUtil jwtUtil;

    private final UserMapper userMapper;

    private final EmailService emailService;

    private static final long EXPIRES_JWT = 86400*1000L;

    public AuthServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager, JwtUtil jwtUtil, UserMapper userMapper, TokenRepository tokenRepository, EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.userMapper = userMapper;
        this.tokenRepository = tokenRepository;
        this.emailService = emailService;
    }

    @Override
    public void register(RegisterRequest registerRequest) throws AppException {
        if (userRepository.findByEmail(registerRequest.getEmail()) != null) {
            throw new AppException(500, "Email đã tồn tại !!");
        }
        if (!registerRequest.getPassword().equals(registerRequest.getConfirmPassword())) {
            throw new AppException(500, "Mật khẩu không khớp");
        }
        User user = new User();
        user.setFullName(registerRequest.getFullName());
        user.setUsername(registerRequest.getUsername());
        user.setEmail(registerRequest.getEmail());
        user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        user.setRole(Role.USER);
        user.setStatus(UserStatus.OFFLINE);
        userRepository.save(user);
    }

    @Override
    public AuthResponse login(LoginRequest loginRequest) throws AppException {
        System.out.println(loginRequest);
        User user = userRepository.findByEmail(loginRequest.getEmail());

        if (user == null) {
            throw new AppException(409, "Email hoặc mật khẩu sai");
        }
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new AppException(409, "Email hoặc mật khẩu sai");
        }
        if(user.getStatus().equals(UserStatus.BANNED)) {
            throw new AppException(400, "Tài khoản của bạn đã bị ban");
        }
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        user.setStatus(UserStatus.ONLINE);
        userRepository.save(user);

        String accessToken = jwtUtil.generateToken((UserDetails) authentication.getPrincipal(), EXPIRES_JWT);
        UserResponse userResponse = userMapper.mapToUserResponse(user);
        return new AuthResponse(accessToken, EXPIRES_JWT, userResponse);
    }

    @Override
    public void logout(String token) {

    }

    @Override
    public void forgotPassword(String email) throws AppException {
        User user = userRepository.findByEmail(email);
        if(user == null) {
            throw new AppException(400, "Email chưa được đăng ký");
        }

        String token = UUID.randomUUID().toString();
        Token resetToken = new Token();
        resetToken.setResetToken(token);
        resetToken.setUser(user);
        resetToken.setExpiresAt(Timestamp.valueOf(LocalDateTime.now().plusMinutes(15))); // Token có hiệu lực 15 phút
        tokenRepository.save(resetToken);

        emailService.sendResetPasswordEmail(email, token);
    }

    @Override
    public void resetPassword(ResetPasswordRequest request) throws AppException {
        Token resetToken = tokenRepository.findByResetToken(request.getResetToken());
        if (resetToken == null) {
            throw new AppException(400, "Token không hợp lệ");
        }

        if (resetToken.getExpiresAt().before(new Timestamp(System.currentTimeMillis()))) {
            throw new AppException(400, "Token đã hết hạn");
        }

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new AppException(400, "Mật khẩu xác nhận không khớp");
        }

        User user = resetToken.getUser();
        if (user == null) {
            throw new AppException(400, "Không tìm thấy người dùng");
        }

        String encodedPassword = passwordEncoder.encode(request.getPassword());
        user.setPassword(encodedPassword);
        userRepository.save(user);
        tokenRepository.delete(resetToken);
    }
}
