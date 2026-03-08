package org.example.socialmediabe.dto.request;

import lombok.Data;

@Data
public class ReportRequest {
    private Long id;
    private Long userId;
    private Long reportedUserId;
    private Long reportedPostId;
    private String reason;
}

