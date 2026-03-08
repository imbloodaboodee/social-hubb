package org.example.socialmediabe.service.impl;

import org.example.socialmediabe.dto.request.UserRequest;
import org.example.socialmediabe.dto.response.UserPublicResponse;
import org.example.socialmediabe.dto.response.UserResponse;
import org.example.socialmediabe.entity.Friendship;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.entity.enumeration.FriendshipStatus;
import org.example.socialmediabe.entity.enumeration.UserStatus;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.mapper.UserMapper;
import org.example.socialmediabe.repository.FriendshipRepository;
import org.example.socialmediabe.repository.UserRepository;
import org.example.socialmediabe.security.CustomUserDetails;
import org.example.socialmediabe.service.UserService;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final FriendshipRepository friendshipRepository;

    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository, FriendshipRepository friendshipRepository, UserMapper userMapper, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.friendshipRepository = friendshipRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void createUser(UserRequest userRequest) throws AppException {
        System.out.println(userRequest);
        if (userRepository.findByEmail(userRequest.getEmail()) != null) {
            throw new AppException(400, "Email đã tồn tại");
        }
        User user = userMapper.mapToUser(userRequest);
        user.setPassword(passwordEncoder.encode(userRequest.getPassword()));
        userRepository.save(user);
    }

    @Override
    public void updateUser(Long id, UserRequest userRequest) throws AppException {
        User existedUser = userRepository.findById(id).orElse(null);
        if (existedUser == null) {
            throw new AppException(404, "Không tìm thấy user");
        }
        if (userRepository.findByEmail(userRequest.getEmail()) != null && !existedUser.getEmail().equals(userRequest.getEmail())) {
            throw new AppException(400, "Email đã tồn tại");
        }
        User updatedUser = userMapper.mapToUser(userRequest);
        if (userRequest.getPassword() != null) {
            updatedUser.setPassword(passwordEncoder.encode(userRequest.getPassword()));
        } else {
            updatedUser.setPassword(existedUser.getPassword());
        }
        userRepository.save(updatedUser);
    }

    @Override
    public void deleteUser(Long userId) throws AppException {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            throw new AppException(400, "Không tìm thấy user");
        }
        userRepository.deleteById(userId);
    }

    @Override
    public UserResponse getUserById(Long userId) throws AppException {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null || user.getStatus() == UserStatus.DELETED) {
            throw new AppException(400, "Không tìm thấy user");
        }
        return userMapper.mapToUserResponse(user);
    }

    @Override
    public UserPublicResponse getUserPublicById(Long userId) throws AppException {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null || user.getStatus() == UserStatus.DELETED) {
            throw new AppException(400, "Không tìm thấy user");
        }

        Long currentUserId = getCurrentUser().getUser().getId();

        // Kiểm tra mối quan hệ bạn bè
        Friendship friendship = friendshipRepository
                .findByUserIdAndFriendId(currentUserId, user.getId());

        FriendshipStatus status = FriendshipStatus.NOT_FRIEND;
        Long friendshipId = null;

        if (friendship != null) {
            status = friendship.getStatus();
            friendshipId = friendship.getId();
        } else {
            Friendship reverse = friendshipRepository
                    .findByUserIdAndFriendId(user.getId(), currentUserId);

            if (reverse != null) {
                friendshipId = reverse.getId();

                if (reverse.getStatus() == FriendshipStatus.PENDING) {
                    status = FriendshipStatus.REQUESTED;
                } else {
                    status = reverse.getStatus();
                }
            }
        }

        return new UserPublicResponse(
                user.getId(),
                user.getFullName(),
                user.getUsername(),
                user.getAvatarUrl(),
                user.getCoverPhoto(),
                user.getBio(),
                friendshipId,
                status,
                user.getRole()
                );
    }


    @Override
    public List<UserPublicResponse> getAllUsersPublic(Long currentUserId, String keyword) throws AppException {
        List<User> users = userRepository.searchByKeyword(keyword);
        List<UserPublicResponse> responseList = new ArrayList<>();

        for (User user : users) {
            if (user.getId().equals(currentUserId)) continue; // Bỏ qua chính mình

            // Kiểm tra mối quan hệ bạn bè giữa currentUser và user
            Friendship friendship = friendshipRepository
                    .findByUserIdAndFriendId(currentUserId, user.getId());

            FriendshipStatus status = FriendshipStatus.NOT_FRIEND;
            Long friendshipId = null;

            if (friendship != null) {
                // currentUser là người gửi
                status = friendship.getStatus();
                friendshipId = friendship.getId();
            } else {
                // Kiểm tra nếu user gửi lời mời cho currentUser (đảo ngược)
                Friendship reverse = friendshipRepository
                        .findByUserIdAndFriendId(user.getId(), currentUserId);

                if (reverse != null) {
                    friendshipId = reverse.getId();

                    // Phân biệt trạng thái dựa trên người gửi/nhận
                    if (reverse.getStatus() == FriendshipStatus.PENDING) {
                        // Nếu trạng thái là PENDING và user là người gửi,
                        // thì đối với currentUser (người nhận) trạng thái là PENDING
                        status = FriendshipStatus.REQUESTED;
                    } else {
                        status = reverse.getStatus();
                    }
                }
            }

            responseList.add(new UserPublicResponse(
                    user.getId(),
                    user.getFullName(),
                    user.getUsername(),
                    user.getAvatarUrl(),
                    user.getCoverPhoto(),
                    user.getBio(),
                    friendshipId,
                    status,
                    user.getRole()
            ));
        }

        return responseList;
    }

    @Override
    public UserResponse getUserByEmail(String email) throws AppException {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            throw new AppException(400, "Email không tồn tại");
        }
        return userMapper.mapToUserResponse(user);
    }

    @Override
    public List<UserResponse> getAllUsers() {
        return userRepository.findAllActiveUsers(UserStatus.DELETED).stream().map(userMapper::mapToUserResponse).toList();
    }

    @Override
    public List<UserPublicResponse> getAllFriends(Long userId) throws AppException {
        User user = userRepository.findById(userId).orElseThrow(() -> new AppException(400, "Không tìm thấy user"));

        List<Friendship> friends = friendshipRepository.findAllByUserAndStatus(user, FriendshipStatus.ACCEPTED);
        List<Friendship> friendsOf = friendshipRepository.findAllByFriendAndStatus(user, FriendshipStatus.ACCEPTED);

        List<User> friendUsers = friends.stream().map(Friendship::getFriend).collect(Collectors.toList());
        List<User> friendUsersOf = friendsOf.stream().map(Friendship::getUser).toList();

        friendUsers.addAll(friendUsersOf);

        return friendUsers.stream().map(userMapper::mapToUserPublicResponse).toList();
    }

    public CustomUserDetails getCurrentUser() throws AppException {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails customUserDetails) {
            return customUserDetails;
        }
        throw new AppException(403, "Bạn chưa xác thực tài khoản");
    }
}
