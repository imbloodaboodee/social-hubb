package org.example.socialmediabe.dto.request;

import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.socialmediabe.entity.enumeration.Role;
import org.example.socialmediabe.entity.enumeration.UserStatus;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class UserRequest {
    private Long id;
    private String fullName;
    private String username;
    private String email;
    private String phoneNumber;
    private String password;
    private String avatarUrl;
    private String bio;
    private String coverPhoto;
    private Integer age;
    private String location;
    private Role role;
    private UserStatus status;
}
