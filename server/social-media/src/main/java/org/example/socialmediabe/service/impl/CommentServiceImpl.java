package org.example.socialmediabe.service.impl;

import org.example.socialmediabe.dto.request.CommentRequest;
import org.example.socialmediabe.dto.response.CommentResponse;
import org.example.socialmediabe.entity.Comment;
import org.example.socialmediabe.entity.Post;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.entity.enumeration.Role;
import org.example.socialmediabe.mapper.CommentMapper;
import org.example.socialmediabe.repository.CommentRepository;
import org.example.socialmediabe.repository.PostRepository;
import org.example.socialmediabe.repository.UserRepository;
import org.example.socialmediabe.service.CommentService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
public class CommentServiceImpl implements CommentService {

    private final CommentRepository commentRepository;

    private final PostRepository postRepository;

    private final UserRepository userRepository;

    private final CommentMapper commentMapper;

    public CommentServiceImpl(CommentRepository commentRepository, PostRepository postRepository, UserRepository userRepository, CommentMapper commentMapper) {
        this.commentRepository = commentRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.commentMapper = commentMapper;
    }

    @Override
    public List<CommentResponse> getCommentsByPostId(Long postId) {
        return commentRepository.findByPostId(postId).stream().map(commentMapper::mapToCommentResponse).toList();
    }

    @Override
    public CommentResponse createComment(CommentRequest commentRequest) {
        Post post = postRepository.findById(commentRequest.getPostId())
                .orElseThrow(() -> new RuntimeException("Post not found"));
        User user = userRepository.findById(commentRequest.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Comment comment = new Comment();
        comment.setPost(post);
        comment.setUser(user);
        comment.setContent(commentRequest.getContent());

        if (commentRequest.getParentCommentId() != null) {
            Comment parent = commentRepository.findById(commentRequest.getParentCommentId())
                    .orElseThrow(() -> new RuntimeException("Parent comment not found"));
            comment.setParentComment(parent);
        }

        Comment result = commentRepository.save(comment);
        return commentMapper.mapToCommentResponse(result);
    }

    @Override
    public void deleteComment(User user, Long commentId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        if (!Objects.equals(comment.getUser().getId(), user.getId()) && !user.getRole().equals(Role.ADMIN)) {
            throw new RuntimeException("User not authorized to delete this comment");
        }
        commentRepository.delete(comment);
    }

    @Override
    public CommentResponse updateComment(Long id, String newContent) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        System.out.println("newContent: " + newContent);
        comment.setContent(newContent);
        Comment result = commentRepository.save(comment);
        return commentMapper.mapToCommentResponse(result);
    }

}
