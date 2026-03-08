package org.example.socialmediabe.dto.response;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.example.socialmediabe.entity.enumeration.Role;
import org.example.socialmediabe.entity.enumeration.UserStatus;

import java.sql.Timestamp;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserResponse {
    private Long id;
    private String fullName;
    private String username;
    private String email;
    private String phoneNumber;
    private String avatarUrl;
    private String bio;
    private String coverPhoto;
    private Integer age;
    private String location;
    private Role role;
    private UserStatus status;
    private Timestamp createdAt;

    public UserResponse(Long id, String fullName, String avatarUrl) {
        this.id = id;
        this.fullName = fullName;
        this.avatarUrl = avatarUrl;
    }
}
