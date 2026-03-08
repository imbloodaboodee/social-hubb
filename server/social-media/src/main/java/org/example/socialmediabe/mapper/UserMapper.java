package org.example.socialmediabe.mapper;

import org.example.socialmediabe.dto.request.UserRequest;
import org.example.socialmediabe.dto.response.UserPublicResponse;
import org.example.socialmediabe.dto.response.UserResponse;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.entity.enumeration.Role;
import org.example.socialmediabe.entity.enumeration.UserStatus;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserResponse mapToUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getUsername(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getAvatarUrl(),
                user.getBio(),
                user.getCoverPhoto(),
                user.getAge(),
                user.getLocation(),
                user.getRole(),
                user.getStatus(),
                user.getCreatedAt()
        );
    }

    public UserPublicResponse mapToUserPublicResponse(User user) {
        UserPublicResponse userPublicResponse = new UserPublicResponse();
        userPublicResponse.setId(user.getId());
        userPublicResponse.setFullName(user.getFullName());
        userPublicResponse.setUsername(user.getUsername());
        userPublicResponse.setAvatarUrl(user.getAvatarUrl());
        userPublicResponse.setBio(user.getBio());
        userPublicResponse.setCoverPhoto(user.getCoverPhoto());
        userPublicResponse.setRole(user.getRole());
        return userPublicResponse;
    }

    public User mapToUser(UserRequest userRequest) {
        User user = new User();
        user.setId(userRequest.getId());
        user.setFullName(userRequest.getFullName());
        user.setUsername(userRequest.getUsername());
        user.setEmail(userRequest.getEmail());
        user.setPhoneNumber(userRequest.getPhoneNumber());
        user.setAvatarUrl(userRequest.getAvatarUrl());
        user.setBio(userRequest.getBio());
        user.setCoverPhoto(userRequest.getCoverPhoto());
        user.setAge(userRequest.getAge());
        user.setLocation(userRequest.getLocation());
        user.setRole(userRequest.getRole() != null ? userRequest.getRole() : Role.USER);
        return user;
    }

}
