package org.example.socialmediabe.service.impl;

import org.example.socialmediabe.dto.request.MessageRequest;
import org.example.socialmediabe.dto.response.MessageResponse;
import org.example.socialmediabe.entity.Conversation;
import org.example.socialmediabe.entity.MediaFile;
import org.example.socialmediabe.entity.Message;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.entity.enumeration.MediaType;
import org.example.socialmediabe.repository.ConversationRepository;
import org.example.socialmediabe.repository.MediaFileRepository;
import org.example.socialmediabe.repository.MessageRepository;
import org.example.socialmediabe.repository.UserRepository;
import org.example.socialmediabe.service.ConversationService;
import org.example.socialmediabe.service.MessageService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Service
public class MessageServiceImpl implements MessageService {

    private final MessageRepository messageRepository;
    private final ConversationService conversationService;
    private final ConversationRepository conversationRepository;
    private final UserRepository userRepository;
    private final MediaFileRepository mediaFileRepository;

    public MessageServiceImpl(MessageRepository messageRepository, ConversationService conversationService, ConversationRepository conversationRepository, UserRepository userRepository, MediaFileRepository mediaFileRepository) {
        this.messageRepository = messageRepository;
        this.conversationService = conversationService;
        this.conversationRepository = conversationRepository;
        this.userRepository = userRepository;
        this.mediaFileRepository = mediaFileRepository;
    }

    @Override
    @Transactional
    public Message sendMessage(MessageRequest messageRequest) {
        // 1. Tạo hoặc lấy cuộc trò chuyện
        Conversation conversation = conversationService.getOrCreateConversation(
                messageRequest.getSenderId(), messageRequest.getReceiverId());

        // 2. Lấy thông tin người gửi
        User sender = userRepository.findById(messageRequest.getSenderId())
                .orElseThrow(() -> new RuntimeException("Sender not found"));

        // 3. Tạo và lưu tin nhắn
        Message message = new Message(null, conversation, sender, messageRequest.getContent(), false, new Timestamp(System.currentTimeMillis()));
        Message savedMessage = messageRepository.save(message);

        // 4. Lưu các file media nếu có
        if (messageRequest.getMediaUrls() != null && !messageRequest.getMediaUrls().isEmpty()) {
            List<MediaFile> mediaFiles = messageRequest.getMediaUrls().stream()
                    .map(url -> new MediaFile(null, url, "IMAGE", savedMessage.getId(), MediaType.MESSAGE, new Timestamp(System.currentTimeMillis())))
                    .toList();

            mediaFileRepository.saveAll(mediaFiles);
        }

        // 5. Cập nhật lastMessage trong Conversation
        conversation.setLastMessage(messageRequest.getContent());
        conversationRepository.save(conversation);

        return savedMessage;
    }

    public List<MessageResponse> getMessages(Long user1Id, Long user2Id) {
        Conversation conversation = conversationService.getOrCreateConversation(user1Id, user2Id);
        List<Message> messages = messageRepository.findByConversationId(conversation.getId());

        return messages.stream().map(message -> {
            List<String> mediaUrls = mediaFileRepository.findByReferenceIdAndMediaType(
                            message.getId(), MediaType.MESSAGE)
                    .stream().map(MediaFile::getFileUrl)
                    .toList();

            return new MessageResponse(message.getId(), message.getSender().getId(), message.getContent(), mediaUrls);
        }).toList();
    }

    @Override
    public List<MessageResponse> getMessagesByConversation(Long conversationId) {
        List<Message> messages = messageRepository.findByConversationId(conversationId);

        return messages.stream().map(message -> {
            List<String> mediaUrls = mediaFileRepository.findByReferenceIdAndMediaType(
                            message.getId(), MediaType.MESSAGE)
                    .stream().map(MediaFile::getFileUrl)
                    .toList();

            return new MessageResponse(
                    message.getId(),
                    message.getSender().getId(),
                    message.getContent(),
                    mediaUrls
            );
        }).toList();
    }


    @Override
    public boolean deleteMessage(Long messageId) {
        try {
            Optional<Message> messageOpt = messageRepository.findById(messageId);
            if (messageOpt.isPresent()) {
                messageRepository.deleteById(messageId);
                return true;
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }
}
