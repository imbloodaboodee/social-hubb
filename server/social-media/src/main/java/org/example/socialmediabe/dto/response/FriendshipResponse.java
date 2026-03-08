package org.example.socialmediabe.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.socialmediabe.entity.enumeration.FriendshipStatus;

import java.sql.Timestamp;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FriendshipResponse {
    private Long id;
    private UserResponse user;
    private UserResponse friend;
    private FriendshipStatus status;
    private Timestamp createdAt;
}
