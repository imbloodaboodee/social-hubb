package org.example.socialmediabe.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConversationResponse {
    private Long id;
    private Long receiverId;
    private String receiverName;
    private String receiverAvatar;
    private String lastMessage;
    private Timestamp createdAt;
    private Timestamp updatedAt;
}
