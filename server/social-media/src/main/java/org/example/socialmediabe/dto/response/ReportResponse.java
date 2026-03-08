package org.example.socialmediabe.dto.response;

import lombok.Data;

import java.sql.Timestamp;

@Data
public class ReportResponse {
    private Long id;
    private Long reporterId;
    private String reporterUsername;

    private Long reportedUserId;
    private String reportedUsername;

    private Long reportedPostId;
    private String reportedPostTitle; // hoặc nội dung

    private String reason;
    private String status;
    private Timestamp createdAt;
}
