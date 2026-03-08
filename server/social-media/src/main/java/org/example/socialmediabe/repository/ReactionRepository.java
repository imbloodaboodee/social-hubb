package org.example.socialmediabe.repository;

import org.example.socialmediabe.entity.Reaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public interface ReactionRepository extends JpaRepository<Reaction, Long> {

    @Query("SELECT COUNT(r) FROM Reaction r WHERE r.post.id = :postId AND r.reactionType = 'LIKE'")
    int countLikesByPostId(@Param("postId") Long postId);

    @Query("SELECT COUNT(r) > 0 FROM Reaction r WHERE r.post.id = :postId AND r.user.id = :userId AND r.reactionType = 'LIKE'")
    boolean isPostLikedByUser(@Param("postId") Long postId, @Param("userId") Long userId);

    @Query("SELECT r.post.id, COUNT(r) FROM Reaction r WHERE r.post.id IN :postIds AND r.reactionType = 'LIKE' GROUP BY r.post.id")
    List<Object[]> countLikesByPostIds(@Param("postIds") List<Long> postIds);

    default Map<Long, Integer> getLikeCountsByPostIds(List<Long> postIds) {
        return countLikesByPostIds(postIds).stream()
                .collect(Collectors.toMap(
                        row -> (Long) row[0],  // postId
                        row -> ((Number) row[1]).intValue()  // like count
                ));
    }

    @Query("SELECT r.post.id FROM Reaction r WHERE r.post.id IN :postIds AND r.user.id = :userId AND r.reactionType = 'LIKE'")
    List<Long> findLikedPostIdsByUser(@Param("postIds") List<Long> postIds, @Param("userId") Long userId);

    Optional<Reaction> findByUserIdAndPostId(Long userId, Long postId);

    default Map<Long, Boolean> checkPostsLikedByUser(List<Long> postIds, Long userId) {
        return findLikedPostIdsByUser(postIds, userId).stream()
                .collect(Collectors.toMap(postId -> postId, postId -> true));
    }

}
