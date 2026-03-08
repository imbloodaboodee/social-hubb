package org.example.socialmediabe.service.impl;

import org.example.socialmediabe.entity.Comment;
import org.example.socialmediabe.entity.Post;
import org.example.socialmediabe.entity.Reaction;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.repository.PostRepository;
import org.example.socialmediabe.repository.ReactionRepository;
import org.example.socialmediabe.repository.UserRepository;
import org.example.socialmediabe.service.ReactionService;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class ReactionServiceImpl implements ReactionService {

    private final ReactionRepository reactionRepository;
    private final UserRepository userRepository;
    private final PostRepository postRepository;

    public ReactionServiceImpl(ReactionRepository reactionRepository, UserRepository userRepository, PostRepository postRepository) {
        this.reactionRepository = reactionRepository;
        this.userRepository = userRepository;
        this.postRepository = postRepository;
    }

    @Override
    public void addReaction(Long userId, Long postId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        // Kiểm tra xem đã có reaction chưa
        Optional<Reaction> existingReaction = reactionRepository
                .findByUserIdAndPostId(userId, postId);

        if (existingReaction.isPresent()) {
            // Nếu đã có thì xóa
            reactionRepository.delete(existingReaction.get());
        } else {
            // Nếu chưa có thì thêm mới
            Reaction reaction = new Reaction();
            reaction.setUser(user);
            reaction.setPost(post);
            reaction.setReactionType(Reaction.ReactionType.LIKE);
            reactionRepository.save(reaction);
        }
    }


    @Override
    public void removeReaction(Long userId, Long postId) {
        Reaction reaction = reactionRepository.findByUserIdAndPostId(userId, postId)
                .orElseThrow(() -> new RuntimeException("Reaction not found"));
        reactionRepository.delete(reaction);
    }
}
