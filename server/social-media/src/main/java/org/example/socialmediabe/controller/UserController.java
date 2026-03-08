package org.example.socialmediabe.controller;

import org.example.socialmediabe.dto.request.UserRequest;
import org.example.socialmediabe.dto.response.UserPublicResponse;
import org.example.socialmediabe.dto.response.UserResponse;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.entity.enumeration.Role;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.security.CustomUserDetails;
import org.example.socialmediabe.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody UserRequest userRequest) {
        if(userRequest.getId() != null) {
            return ResponseEntity.badRequest().body("Tạo mới user không được có id trong request");
        }
        try {
            userService.createUser(userRequest);
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
        return ResponseEntity.ok("Tạo user thành công");
    }

    @PutMapping("/{id}")
    public ResponseEntity<String> updateUser(@PathVariable Long id, @RequestBody UserRequest userRequest) {
        if(userRequest.getId() == null) {
            return ResponseEntity.badRequest().body("Cập nhật user phải có id trong request");
        }
        try {
            CustomUserDetails customUserDetails = getCurrentUser();

            if (!customUserDetails.getUser().getId().equals(id) && customUserDetails.getUser().getRole() != Role.ADMIN) {
                return ResponseEntity.status(403).body("Bạn chỉ có thể cập nhật thông tin của chính mình");
            }

            userService.updateUser(id, userRequest);
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
        return ResponseEntity.ok("Cập nhật user thành công");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        CustomUserDetails customUserDetails = null;
        try {
            customUserDetails = getCurrentUser();
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }

        if (!customUserDetails.getUser().getId().equals(id) && customUserDetails.getUser().getRole() != Role.ADMIN) {
            return ResponseEntity.status(403).body("Bạn chỉ có thể xóa tài khoản của mình");
        }

        try {
            userService.deleteUser(id);
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
        return ResponseEntity.ok("Xóa user thành công");
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        CustomUserDetails customUserDetails = null;
        try {
            customUserDetails = getCurrentUser();
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }

        System.out.println(customUserDetails);
        if(customUserDetails.getUser().getRole().equals(Role.ADMIN) || customUserDetails.getUser().getId().equals(id)) {
            try {
                UserResponse  userResponse = userService.getUserById(id);
                return ResponseEntity.ok(userResponse);
            } catch (AppException e) {
                return ResponseEntity.status(e.getCode()).body(e.getMessage());
            }
        }
        try {
            UserPublicResponse userPublicResponse = userService.getUserPublicById(id);
            return ResponseEntity.ok(userPublicResponse);
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/{id}/friends")
    public ResponseEntity<?> getAllFriends(@PathVariable Long id) throws AppException {
        return ResponseEntity.ok(userService.getAllFriends(id));
    }

    @GetMapping("/{id}/public")
    public ResponseEntity<?> getUserPublicById(@PathVariable Long id) throws AppException {
        return ResponseEntity.ok(userService.getUserPublicById(id));
    }

    // 6. Tìm kiếm user theo keyword (dùng cho search người dùng)
    @GetMapping("/public")
    public ResponseEntity<?> getAllUsersPublic(
            @RequestParam(required = false, defaultValue = "") String keyword) throws AppException {
        CustomUserDetails customUserDetails = null;
        try {
            customUserDetails = getCurrentUser();
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
        return ResponseEntity.ok(userService.getAllUsersPublic(customUserDetails.getUser().getId(), keyword));
    }

    @GetMapping("/me")
    public ResponseEntity<CustomUserDetails> me() throws AppException {
        return ResponseEntity.ok(userService.getCurrentUser());
    }

    private CustomUserDetails getCurrentUser() throws AppException {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails customUserDetails) {
            return customUserDetails;
        }
        throw new AppException(403, "Bạn chưa xác thực tài khoản");
    }

}
