package org.example.socialmediabe.repository;

import org.example.socialmediabe.entity.Post;
import org.example.socialmediabe.entity.enumeration.Privacy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {

    @Query("SELECT p FROM Post p LEFT JOIN FETCH p.originalPost WHERE p.user.id = :userId ORDER BY p.createdAt DESC")
    List<Post> findAllPostsByUserId(@Param("userId") Long userId);

    List<Post> findByIdIn(List<Long> ids);

    @Query("SELECT p FROM Post p " +
            "WHERE p.user.id = :userId " +
            "OR p.user.id IN :friendIds " +
            "OR p.privacy = :privacy ORDER BY p.createdAt DESC")
    List<Post> findPostsByUserIdsOrPrivacy(Long userId, List<Long> friendIds, Privacy privacy);

    List<Post> findByOriginalPostId(Long originalPostId);

}
