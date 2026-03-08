package org.example.socialmediabe.controller;

import org.example.socialmediabe.dto.request.MessageDeleteRequest;
import org.example.socialmediabe.dto.request.MessageRequest;
import org.example.socialmediabe.entity.Message;
import org.example.socialmediabe.service.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;

    private final MessageService messageService;

    public ChatController(SimpMessagingTemplate messagingTemplate, MessageService messageService) {
        this.messagingTemplate = messagingTemplate;
        this.messageService = messageService;
    }


    @MessageMapping("/sendMessage")
    public void sendMessage(MessageRequest messageRequest) {

        Message sentMessage = messageService.sendMessage(messageRequest);

        String topic = "";

        if (sentMessage.getConversation() != null) {
            topic = "/topic/messages/" + sentMessage.getConversation().getId();
        } else {
            Long senderId = messageRequest.getSenderId();
            Long receiverId = messageRequest.getReceiverId();
            topic = "/topic/messages/direct/" + senderId + "/" + receiverId;
//            messagingTemplate.convertAndSend("/topic/messages/direct/" + receiverId + "/" + senderId, messageRequest); // Gửi cho chiều ngược lại
        }
        messagingTemplate.convertAndSend(topic, messageRequest);
    }

    @MessageMapping("/deleteMessage")
    public void deleteMessage(MessageDeleteRequest deleteRequest) {
        // Xóa tin nhắn từ database
        boolean deleted = messageService.deleteMessage(deleteRequest
                .getMessageId());

        if (deleted) {
            // Xác định topic để gửi thông báo xóa
            String topic = "";
            if (deleteRequest.getConversationId() != null) {
                topic = "/topic/messages/" + deleteRequest.getConversationId();
            } else {
                Long senderId = deleteRequest.getSenderId();
                Long receiverId = deleteRequest.getReceiverId();

                // Gửi thông báo đến cả hai bên trong trò chuyện trực tiếp
                messagingTemplate.convertAndSend("/topic/messages/direct/" + senderId + "/" + receiverId, deleteRequest);
                messagingTemplate.convertAndSend("/topic/messages/direct/" + receiverId + "/" + senderId, deleteRequest);
                return;
            }

            messagingTemplate.convertAndSend(topic, deleteRequest);
        }
    }
}