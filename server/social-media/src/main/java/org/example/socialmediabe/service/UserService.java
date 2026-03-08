package org.example.socialmediabe.service;

import org.example.socialmediabe.dto.request.UserRequest;
import org.example.socialmediabe.dto.response.UserPublicResponse;
import org.example.socialmediabe.dto.response.UserResponse;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.security.CustomUserDetails;

import java.util.List;

public interface UserService {
    void createUser(UserRequest userRequest) throws AppException;
    void updateUser(Long id, UserRequest userRequest) throws AppException;
    void deleteUser(Long userId) throws AppException;
    UserResponse getUserById(Long userId) throws AppException;
    UserPublicResponse getUserPublicById(Long userId) throws AppException;
    List<UserPublicResponse> getAllUsersPublic(Long currentUserId, String keyword) throws AppException;
    UserResponse getUserByEmail(String email) throws AppException;
    List<UserResponse> getAllUsers();
    List<UserPublicResponse> getAllFriends(Long userId) throws AppException;
    CustomUserDetails getCurrentUser() throws AppException;
}
