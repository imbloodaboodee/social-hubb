package org.example.socialmediabe.mapper;

import org.example.socialmediabe.dto.response.FriendshipResponse;
import org.example.socialmediabe.dto.response.UserResponse;
import org.example.socialmediabe.entity.Friendship;
import org.springframework.stereotype.Component;

@Component
public class FriendshipMapper {

    public FriendshipResponse mapToFriendshipResponse(Friendship friendship) {
        return new FriendshipResponse(
                friendship.getId(),
                new UserResponse(friendship.getUser().getId(), friendship.getUser().getFullName(), friendship.getUser().getAvatarUrl()),
                new UserResponse(friendship.getFriend().getId(), friendship.getFriend().getFullName(), friendship.getFriend().getAvatarUrl()),
                friendship.getStatus(),
                friendship.getCreatedAt()
        );
    }
}