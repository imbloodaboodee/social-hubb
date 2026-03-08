package org.example.socialmediabe.service;

public interface ReactionService {
    void addReaction(Long userId, Long postId);
    void removeReaction(Long userId, Long postId);
}
