package org.example.socialmediabe.dto.response;

import jakarta.persistence.*;
import lombok.Builder;
import lombok.Data;
import org.example.socialmediabe.entity.ChatConversation;

@Builder
@Data
public class ChatMessageResponse {
    private Long id;
    private ChatConversation chatConversation;
    private String content;
    private boolean userMessage;


}
