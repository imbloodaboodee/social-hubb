package org.example.socialmediabe.mapper;

import org.example.socialmediabe.dto.request.PostRequest;
import org.example.socialmediabe.dto.response.PostResponse;
import org.example.socialmediabe.entity.Post;
import org.springframework.stereotype.Component;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Component
public class PostMapper {

    public Post mapToPost(PostRequest postRequest) {
        Post post = new Post();
        post.setId(postRequest.getId());
        post.setContent(postRequest.getContent());
        post.setPrivacy(postRequest.getPrivacy());
        return post;
    }

    public PostResponse mapToPostResponse(Post post) {
        PostResponse postResponse = new PostResponse();
        postResponse.setId(post.getId());
        postResponse.setContent(post.getContent());
        postResponse.setPrivacy(post.getPrivacy());
        postResponse.setCreatedAt(formatTimestamp(post.getCreatedAt()));
        postResponse.setUpdatedAt(formatTimestamp(post.getUpdatedAt()));
        return postResponse;
    }

    private String formatTimestamp(Timestamp timestamp) {
        LocalDateTime localDateTime = timestamp.toLocalDateTime();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("HH:mm:ss dd/MM/yyyy");
        return localDateTime.format(formatter);
    }
}
