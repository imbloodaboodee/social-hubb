package org.example.socialmediabe.dto.request;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MessageDeleteRequest {
    private Long messageId;
    private Long senderId;
    private Long content;
    private Long conversationId;
    private Long receiverId;
    private String type = "DELETE";
}
