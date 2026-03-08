package org.example.socialmediabe.service.impl;

import org.example.socialmediabe.dto.request.ChatConversationRequest;
import org.example.socialmediabe.dto.response.ChatConversationResponse;
import org.example.socialmediabe.entity.ChatConversation;
import org.example.socialmediabe.entity.ChatMessage;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.repository.ChatConversationRepository;
import org.example.socialmediabe.repository.ChatMessageRepository;
import org.example.socialmediabe.repository.UserRepository;
import org.example.socialmediabe.security.CustomUserDetails;
import org.example.socialmediabe.service.ChatConversationService;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.example.socialmediabe.entity.User;

import java.util.List;
import java.util.Optional;

@Service
public class ChatConversationServiceImpl implements ChatConversationService {


    private final ChatConversationRepository chatConversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;

    public ChatConversationServiceImpl(ChatConversationRepository chatConversationRepository, ChatMessageRepository chatMessageRepository,
                                       UserRepository userRepository) throws AppException {
        this.chatConversationRepository = chatConversationRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.userRepository = userRepository;
    }

    @Override
    public ChatConversationResponse findById(Long conversationId) throws AppException {
        ChatConversation chatConversation = chatConversationRepository.findById(conversationId)
                .orElseThrow(() -> new AppException(404, "Không tìm thấy chat"));
        List<ChatMessage> chatMessages = chatMessageRepository.findByConversationId(conversationId);
        ChatConversationResponse res = ChatConversationResponse.builder()
                .id(chatConversation.getId())
                .chatMessages(chatMessages)
                .userId(chatConversation.getUser().getId())
                .name(chatConversation.getName())
                .threadId(chatConversation.getThreadId())
                .createdAt(chatConversation.getCreatedAt())
                .build();
        return res;
    }

    @Override
    public ChatConversation getById(Long conversationId) throws AppException {
        ChatConversation chatConversation = chatConversationRepository.findById(conversationId)
                .orElseThrow(() -> new AppException(404, "Không tìm thấy chat"));
        return chatConversation;
    }

    @Override
    public List<ChatConversation> getConversations() throws AppException {
        CustomUserDetails customUserDetails = getCurrentUser();

        return chatConversationRepository.findByUserId(customUserDetails.getUser().getId());
    }

    @Override
    public void deleteConversation(Long conversationId) throws AppException {
        ChatConversation chatConversationToDelete = chatConversationRepository
                .findById(conversationId)
                .orElseThrow(() -> new AppException(404, "Không tìm thấy chat"));
    }

    @Override
    public ChatConversation createConversation(ChatConversationRequest chatConversationRequest) throws AppException {
        User user = userRepository
                .findById(chatConversationRequest.getUserId())
                .orElseThrow(() -> new AppException(404, "Không tìm thấy user"));

        ChatConversation req =
                ChatConversation.builder()
                        .user(user)
                        .name(chatConversationRequest.getName())
                        .threadId(chatConversationRequest.getThreadId())
                        .build();
        ChatConversation res = chatConversationRepository.save(req);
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
