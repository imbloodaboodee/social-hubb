package org.example.socialmediabe.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CommentResponse {
    private Long id;
    private UserPublicResponse author;
    private String content;
    private Long parentCommentId;
    private List<CommentResponse> replies;
    private Timestamp createdAt;
    private Timestamp updatedAt;
}
