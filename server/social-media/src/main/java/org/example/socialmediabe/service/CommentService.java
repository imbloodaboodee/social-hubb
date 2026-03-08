package org.example.socialmediabe.service;

import org.example.socialmediabe.dto.request.CommentRequest;
import org.example.socialmediabe.dto.response.CommentResponse;
import org.example.socialmediabe.entity.User;

import java.util.List;

public interface CommentService {
    List<CommentResponse> getCommentsByPostId(Long postId);
    CommentResponse createComment(CommentRequest commentRequest);
    void deleteComment(User user, Long commentId);
    CommentResponse updateComment(Long id, String newContent);
}
