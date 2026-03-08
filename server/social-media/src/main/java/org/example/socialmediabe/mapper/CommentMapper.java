package org.example.socialmediabe.mapper;

import org.example.socialmediabe.dto.response.CommentResponse;
import org.example.socialmediabe.entity.Comment;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class CommentMapper {

    private final UserMapper userMapper;

    public CommentMapper(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    public CommentResponse mapToCommentResponse(Comment comment) {
        CommentResponse response = new CommentResponse();
        response.setId(comment.getId());
        response.setAuthor(userMapper.mapToUserPublicResponse(comment.getUser()));
        response.setContent(comment.getContent());
        response.setParentCommentId(comment.getParentComment() == null ? null : comment.getParentComment().getId());
        response.setReplies(comment.getReplies() == null ? null : mapToCommentResponseList(comment.getReplies()));
        response.setCreatedAt(comment.getCreatedAt());
        response.setUpdatedAt(comment.getUpdatedAt());
        return response;
    }

    public List<CommentResponse> mapToCommentResponseList(List<Comment> comments) {
        return comments.stream().map(this::mapToCommentResponse).collect(Collectors.toList());
    }
}
