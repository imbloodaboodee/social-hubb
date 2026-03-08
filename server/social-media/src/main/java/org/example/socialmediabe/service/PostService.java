package org.example.socialmediabe.service;

import org.example.socialmediabe.dto.request.PostRequest;
import org.example.socialmediabe.dto.response.PostResponse;
import org.example.socialmediabe.entity.Post;
import org.example.socialmediabe.exception.AppException;

import java.util.List;

public interface PostService {
    PostResponse createPost(PostRequest postRequest) throws AppException;
    void updatePost(Long postId, PostRequest postRequest) throws AppException;
    void deletePost(Long postId) throws AppException;
    List<PostResponse> getPostsByUserId(Long userId) throws AppException;
    List<PostResponse> getAllPosts(Long userId) throws AppException;
    PostResponse getPostById(Long postId) throws AppException;
    PostResponse sharePost(PostRequest postRequest) throws AppException;
}
