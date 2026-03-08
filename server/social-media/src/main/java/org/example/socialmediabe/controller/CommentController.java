package org.example.socialmediabe.controller;

import org.example.socialmediabe.dto.request.CommentRequest;
import org.example.socialmediabe.dto.response.CommentResponse;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.security.CustomUserDetails;
import org.example.socialmediabe.service.CommentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @GetMapping("/post/{postId}")
    public ResponseEntity<?> getCommentsByPostId(@PathVariable("postId") Long postId) {
        return ResponseEntity.ok().body(commentService.getCommentsByPostId(postId));
    }

    @PostMapping
    public ResponseEntity<?> createComment(@RequestBody CommentRequest commentRequest) {
        CommentResponse result = commentService.createComment(commentRequest);
        return ResponseEntity.ok().body(result);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteComment(@PathVariable Long id) {
        CustomUserDetails customUserDetails = null;
        try {
            customUserDetails = getCurrentUser();
            commentService.deleteComment(customUserDetails.getUser(), id);
            return ResponseEntity.noContent().build();
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateComment(@PathVariable Long id, @RequestBody Map<String, String> request) {
        String content = request.get("content");
        CommentResponse result = commentService.updateComment(id, content);
        return ResponseEntity.ok().body(result);
    }


    private CustomUserDetails getCurrentUser() throws AppException {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails customUserDetails) {
            return customUserDetails;
        }
        throw new AppException(403, "Bạn chưa xác thực tài khoản");
    }
}
