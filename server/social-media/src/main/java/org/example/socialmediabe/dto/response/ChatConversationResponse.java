package org.example.socialmediabe.dto.response;

import lombok.Builder;
import lombok.Data;
import org.example.socialmediabe.entity.ChatMessage;
import org.example.socialmediabe.entity.User;

import java.sql.Timestamp;
import java.util.List;

@Data
@Builder
public class ChatConversationResponse {
    private Long id;
    private String name;
    private Long userId;
    private Long threadId;
    private Timestamp createdAt;
    private List<ChatMessage> chatMessages;
}
