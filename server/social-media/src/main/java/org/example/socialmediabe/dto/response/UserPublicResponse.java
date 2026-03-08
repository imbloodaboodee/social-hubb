package org.example.socialmediabe.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.socialmediabe.entity.enumeration.FriendshipStatus;
import org.example.socialmediabe.entity.enumeration.Role;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserPublicResponse {
    private Long id;
    private String fullName;
    private String username;
    private String avatarUrl;
    private String coverPhoto;
    private String bio;
    private Long friendshipId;
    private FriendshipStatus friendshipStatus;
    private Role role;
}