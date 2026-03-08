package org.example.socialmediabe.repository;

import org.example.socialmediabe.entity.Friendship;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.entity.enumeration.FriendshipStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FriendshipRepository extends JpaRepository<Friendship, Long> {
    Friendship findFriendshipById(Long id);

    List<Friendship> findAllByUserAndStatus(User user, FriendshipStatus status);

    List<Friendship> findAllByFriendAndStatus(User user, FriendshipStatus status);

    @Query("SELECT f FROM Friendship f WHERE (f.user.id = :userId AND f.friend.id = :friendId)")
    Friendship findByUserIdAndFriendId(@Param("userId") Long userId, @Param("friendId") Long friendId);

    @Query("SELECT f FROM Friendship f WHERE f.friend.id = :userId AND f.status = 'PENDING'")
    List<Friendship> findPendingRequestsByUserId(Long userId);


    @Query("SELECT f FROM Friendship f WHERE f.user.id = :userId")
    List<Friendship> findFriendshipsByUserId(Long userId);
}
