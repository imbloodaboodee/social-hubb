package org.example.socialmediabe.service.impl;

import org.example.socialmediabe.dto.response.FriendshipResponse;
import org.example.socialmediabe.entity.Conversation;
import org.example.socialmediabe.entity.Friendship;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.entity.enumeration.FriendshipStatus;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.mapper.FriendshipMapper;
import org.example.socialmediabe.repository.ConversationRepository;
import org.example.socialmediabe.repository.FriendshipRepository;
import org.example.socialmediabe.repository.UserRepository;
import org.example.socialmediabe.service.FriendshipService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FriendshipServiceImpl implements FriendshipService {

    private final FriendshipRepository friendshipRepository;

    private final UserRepository userRepository;

    private final FriendshipMapper friendshipMapper;

    private final ConversationRepository conversationRepository;

    public FriendshipServiceImpl(FriendshipRepository friendshipRepository, UserRepository userRepository, FriendshipMapper friendshipMapper, ConversationRepository conversationRepository) {
        this.friendshipRepository = friendshipRepository;
        this.userRepository = userRepository;
        this.friendshipMapper = friendshipMapper;
        this.conversationRepository = conversationRepository;
    }

    @Override
    @Transactional
    public void sendFriendRequest(Long userId, Long friendId) throws AppException {
        if(userId.equals(friendId)) {
            throw new AppException(400, "Không thể kết bạn với chính mình");
        }
        User requester = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(404, "Người gửi không tồn tại"));

        User addressee = userRepository.findById(friendId)
                .orElseThrow(() -> new AppException(404, "Người nhận không tồn tại"));

        Friendship existingFriendship  = friendshipRepository.findByUserIdAndFriendId(userId, friendId);

        if(existingFriendship != null) {
            if(existingFriendship.getStatus().equals(FriendshipStatus.PENDING)) {
                throw new AppException(400, "Đã gửi yêu cầu kết bạn");
            }
            if(existingFriendship.getStatus().equals(FriendshipStatus.ACCEPTED)) {
                throw new AppException(400, "Hai bạn đã kết bạn rồi !!");
            }
            if(existingFriendship.getStatus().equals(FriendshipStatus.BLOCKED)) {
                throw new AppException(400, "Bạn đã bị block");
            }
            if(existingFriendship.getStatus().equals(FriendshipStatus.REJECTED)) {
                existingFriendship.setStatus(FriendshipStatus.PENDING);
                friendshipRepository.save(existingFriendship);
            }
        }else {
            Friendship friendship = new Friendship();
            friendship.setUser(requester);
            friendship.setFriend(addressee);
            friendship.setStatus(FriendshipStatus.PENDING);
            friendshipRepository.save(friendship);
        }

    }

    @Override
    @Transactional
    public void acceptFriendRequest(Long friendshipId) throws AppException {
        Friendship friendship = friendshipRepository.findById(friendshipId)
                .orElseThrow(() -> new AppException(404, "Lời mời kết bạn không tồn tại"));

        if (friendship.getStatus() != FriendshipStatus.PENDING) {
            throw new AppException(400, "Lời mời này không thể chấp nhận");
        }

        friendship.setStatus(FriendshipStatus.ACCEPTED);
        friendshipRepository.save(friendship);
    }

    @Override
    public void rejectFriendRequest(Long friendshipId) throws AppException {
        Friendship friendship = friendshipRepository.findById(friendshipId)
                .orElseThrow(() -> new AppException(404, "Lời mời kết bạn không tồn tại"));

        if (friendship.getStatus() != FriendshipStatus.PENDING) {
            throw new AppException(400, "Lời mời này không thể từ chối");
        }

        friendship.setStatus(FriendshipStatus.REJECTED);
        friendshipRepository.save(friendship);
    }

    @Override
    @Transactional
    public void deleteFriendRequest(Long friendShipId) throws AppException {
        Friendship friendship = friendshipRepository.findFriendshipById(friendShipId);

        if (friendship == null || friendship.getStatus() != FriendshipStatus.PENDING && friendship.getStatus()!=FriendshipStatus.ACCEPTED) {
            throw new AppException(400, "Không tìm thấy yêu cầu kết bạn hoặc đã xử lý.");
        }

        friendshipRepository.delete(friendship);
    }

    @Override
    @Transactional
    public void blockFriend(Long userId, Long friendId) throws AppException {
        Friendship friendship = friendshipRepository.findByUserIdAndFriendId(userId, friendId);

        if (friendship == null) {
            // Nếu chưa có quan hệ, tạo mới với trạng thái BLOCKED
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new AppException(404, "Người dùng không tồn tại"));

            User friend = userRepository.findById(friendId)
                    .orElseThrow(() -> new AppException(404, "Người bạn không tồn tại"));

            Friendship newFriendship = new Friendship();
            newFriendship.setUser(user);
            newFriendship.setFriend(friend);
            newFriendship.setStatus(FriendshipStatus.BLOCKED);
            friendshipRepository.save(newFriendship);
        } else {
            // Nếu đã có quan hệ, cập nhật trạng thái BLOCKED
            friendship.setStatus(FriendshipStatus.BLOCKED);
            friendshipRepository.save(friendship);
        }
    }

    @Override
    public List<FriendshipResponse> getPendingRequests(Long userId) {
        List<Friendship> friendships = friendshipRepository.findPendingRequestsByUserId(userId);
        return friendships.stream()
                .map(friendshipMapper::mapToFriendshipResponse)
                .toList();
    }
}
