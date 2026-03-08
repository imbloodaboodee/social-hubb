package org.example.socialmediabe.service;

import org.example.socialmediabe.dto.response.ConversationResponse;
import org.example.socialmediabe.entity.Conversation;

import java.util.List;

public interface ConversationService {
    Conversation getOrCreateConversation(Long userId1, Long userId2);
    List<ConversationResponse> getConversations(Long userId);
    void deleteConversation(Long conversationId);
}
