package org.example.socialmediabe.service.impl;

import org.example.socialmediabe.dto.response.ConversationResponse;
import org.example.socialmediabe.entity.Conversation;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.repository.ConversationRepository;
import org.example.socialmediabe.repository.UserRepository;
import org.example.socialmediabe.service.ConversationService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ConversationServiceImpl implements ConversationService {

    private final ConversationRepository conversationRepository;
    private final UserRepository userRepository;

    public ConversationServiceImpl(ConversationRepository conversationRepository, UserRepository userRepository) {
        this.conversationRepository = conversationRepository;
        this.userRepository = userRepository;
    }

    @Override
    public Conversation getOrCreateConversation(Long user1Id, Long user2Id) {
        if (user1Id > user2Id) {
            Long temp = user1Id;
            user1Id = user2Id;
            user2Id = temp;
        }

        Long finalUser1Id = user1Id;
        Long finalUser2Id = user2Id;
        return conversationRepository.findByUser1IdAndUser2Id(user1Id, user2Id)
                .orElseGet(() -> {
                    User user1 = userRepository.findById(finalUser1Id)
                            .orElseThrow(() -> new RuntimeException("User not found"));
                    User user2 = userRepository.findById(finalUser2Id)
                            .orElseThrow(() -> new RuntimeException("User not found"));

                    Conversation newConversation = Conversation.builder()
                            .user1(user1)
                            .user2(user2)
                            .lastMessage(null)
                            .build();

                    return conversationRepository.save(newConversation);
                });
    }

    @Override
    public List<ConversationResponse> getConversations(Long userId) {
        List<Conversation> conversations = conversationRepository.findByUserId(userId);

        return conversations.stream().map(conversation -> {
            // Lấy thông tin người đối diện
            User otherUser = conversation.getUser1().getId().equals(userId) ? conversation.getUser2() : conversation.getUser1();
            return new ConversationResponse(conversation.getId(), otherUser.getId(), otherUser.getFullName(), otherUser.getAvatarUrl(), conversation.getLastMessage(), conversation.getCreatedAt(), conversation.getUpdatedAt());
        }).toList();
    }

    @Override
    public void deleteConversation(Long conversationId) {
        conversationRepository.deleteById(conversationId);
    }
}
