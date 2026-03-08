package org.example.socialmediabe.controller;

import org.example.socialmediabe.dto.request.PostRequest;
import org.example.socialmediabe.dto.response.PostResponse;
import org.example.socialmediabe.entity.Post;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.security.CustomUserDetails;
import org.example.socialmediabe.service.PostService;
import org.example.socialmediabe.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Objects;

@RestController
@RequestMapping("/api/posts")
public class PostController {
    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping
    public ResponseEntity<?> getAllPosts() {
        try {
            CustomUserDetails customUserDetails = getCurrentUser();
            return ResponseEntity.ok().body(postService.getAllPosts(customUserDetails.getUser().getId()));
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<?> createPost(@RequestBody PostRequest postRequest) {
        try {
            PostResponse result = postService.createPost(postRequest);
            return ResponseEntity.ok().body(result);
        } catch (AppException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<?> getAllPostsUser(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(postService.getPostsByUserId(id));
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
    }

    @PutMapping("/{postId}")
    public ResponseEntity<?> updatePost(@PathVariable Long postId, @RequestBody PostRequest postRequest) {
        try {
            postService.updatePost(postId, postRequest);
            return ResponseEntity.ok().body("Post updated successfully");
        } catch (AppException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{postId}")
    public ResponseEntity<?> deletePost(@PathVariable Long postId) {
        try {
            postService.deletePost(postId);
            return ResponseEntity.ok().body("Post deleted successfully");
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
    }

    @GetMapping("/{postId}")
    public ResponseEntity<?> getPostById(@PathVariable Long postId) {
        try {
            return ResponseEntity.ok(postService.getPostById(postId));
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
    }

    @PostMapping("/share")
    public ResponseEntity<?> sharePost(@RequestBody PostRequest postRequest) {
        try {
            PostResponse result = postService.sharePost(postRequest);
            return ResponseEntity.ok().body(result);
        } catch (AppException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    private CustomUserDetails getCurrentUser() throws AppException {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails customUserDetails) {
            return customUserDetails;
        }
        throw new AppException(403, "Bạn chưa xác thực tài khoản");
    }
}
