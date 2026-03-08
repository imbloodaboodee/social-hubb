package org.example.socialmediabe.service;

import org.example.socialmediabe.dto.request.ChatConversationRequest;
import org.example.socialmediabe.dto.response.ChatConversationResponse;
import org.example.socialmediabe.entity.ChatConversation;
import org.example.socialmediabe.exception.AppException;

import java.util.List;
import java.util.Optional;

public interface ChatConversationService {
    ChatConversationResponse findById(Long conversationId) throws AppException;
    ChatConversation getById (Long conversationId) throws AppException;
    List<ChatConversation> getConversations() throws AppException;
    void deleteConversation(Long conversationId) throws AppException;
    ChatConversation createConversation(ChatConversationRequest chatConversationRequest) throws AppException;
}
