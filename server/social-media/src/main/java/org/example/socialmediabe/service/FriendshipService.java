package org.example.socialmediabe.service;

import org.example.socialmediabe.dto.response.FriendshipResponse;
import org.example.socialmediabe.entity.Friendship;
import org.example.socialmediabe.exception.AppException;

import java.util.List;

public interface FriendshipService {
    void sendFriendRequest(Long userId, Long friendId) throws AppException;

    void acceptFriendRequest(Long friendShipId) throws AppException;

    void rejectFriendRequest(Long friendShipId) throws AppException;

    void deleteFriendRequest(Long friendShipId) throws AppException;

    void blockFriend(Long userId, Long friendShipId) throws AppException;

    List<FriendshipResponse> getPendingRequests(Long userId);
}
