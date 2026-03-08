package org.example.socialmediabe.service;

import org.example.socialmediabe.dto.request.MessageRequest;
import org.example.socialmediabe.dto.response.MessageResponse;
import org.example.socialmediabe.entity.Message;

import java.util.List;

public interface MessageService {
    Message sendMessage(MessageRequest messageRequest);
    List<MessageResponse> getMessages(Long user1Id, Long user2Id);
    List<MessageResponse> getMessagesByConversation(Long conversationId);
    boolean deleteMessage(Long messageId);
}
