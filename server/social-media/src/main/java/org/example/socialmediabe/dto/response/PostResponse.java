package org.example.socialmediabe.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.socialmediabe.entity.enumeration.Privacy;

import java.util.ArrayList;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PostResponse {
    private Long id;
    private UserPublicResponse author;  // Thông tin tác giả của bài viết
    private String content;
    private List<String> mediaUrls = new ArrayList<>();
    private Privacy privacy;
    private int likeCount;
    private int commentCount;  // Tổng số bình luận
    private int shareCount;    // Số lần chia sẻ
    private boolean likedByUser;
    private List<CommentResponse> commentResponses = new ArrayList<>();
    private String createdAt;
    private String updatedAt;

    private PostResponse originalPost;
}
