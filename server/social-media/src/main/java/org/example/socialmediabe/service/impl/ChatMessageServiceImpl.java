package org.example.socialmediabe.service.impl;

import org.example.socialmediabe.dto.request.ChatConversationRequest;
import org.example.socialmediabe.dto.request.ChatMessageRequest;
import org.example.socialmediabe.dto.response.ChatConversationResponse;
import org.example.socialmediabe.entity.ChatConversation;
import org.example.socialmediabe.entity.ChatMessage;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.repository.ChatMessageRepository;
import org.example.socialmediabe.security.CustomUserDetails;
import org.example.socialmediabe.service.ChatConversationService;
import org.example.socialmediabe.service.ChatMessageService;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class ChatMessageServiceImpl implements ChatMessageService {
    private final ChatConversationService chatConversationService;
    private final ChatMessageRepository chatMessageRepository;

    public ChatMessageServiceImpl(ChatConversationService chatConversationService, ChatMessageRepository chatMessageRepository) {
        this.chatConversationService = chatConversationService;
        this.chatMessageRepository = chatMessageRepository;
    }

    @Override
    public ChatMessage saveMessage(ChatMessageRequest chatMessageRequest) throws AppException {
        CustomUserDetails customUserDetails = getCurrentUser();
        ChatConversation chatConversation;

        if (chatMessageRequest.getConversationId() == null) {
            ChatConversationRequest newChat = ChatConversationRequest.builder()
                    .threadId(chatMessageRequest.getThreadId())
                    .name("New Chat")
                    .userId(customUserDetails.getUser().getId())
                    .build();
            chatConversation = chatConversationService.createConversation(newChat);
        } else {
            chatConversation = chatConversationService.getById(chatMessageRequest.getConversationId());
        }

        ChatMessage chatMessage = ChatMessage.builder()
                .chatConversation(chatConversation)
                .userMessage(chatMessageRequest.isUserMessage())
                .content(chatMessageRequest.getContent())
                .build();

        ChatMessage res = chatMessageRepository.save(chatMessage);

        return res;
    }

    private CustomUserDetails getCurrentUser() throws AppException {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails customUserDetails) {
            return customUserDetails;
        }
        throw new AppException(403, "Bạn chưa xác thực tài khoản");
    }


}
