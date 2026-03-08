package org.example.socialmediabe.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.socialmediabe.entity.Post;
import org.example.socialmediabe.entity.enumeration.Privacy;

import java.util.List;


@Data
@AllArgsConstructor
@NoArgsConstructor
public class PostRequest {
    private Long id;
    private Long userId;
    private String content;
    private Privacy privacy;
    private Long originalPostId;
    private List<String> mediaUrls;
}
