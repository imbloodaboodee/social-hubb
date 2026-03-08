package org.example.socialmediabe.dto.request;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.socialmediabe.entity.ChatConversation;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ChatMessageRequest {
    private Long conversationId;
    private Long threadId;
    private String content;
    private boolean userMessage;
}
