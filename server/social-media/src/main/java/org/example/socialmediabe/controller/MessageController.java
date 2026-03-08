package org.example.socialmediabe.controller;

import org.example.socialmediabe.dto.request.MessageRequest;
import org.example.socialmediabe.dto.response.MessageResponse;
import org.example.socialmediabe.entity.Message;
import org.example.socialmediabe.service.MessageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    // Gửi tin nhắn
    @PostMapping
    public ResponseEntity<Message> sendMessage(@RequestBody MessageRequest request) {
        return ResponseEntity.ok(messageService.sendMessage(request));
    }

    // Lấy tin nhắn giữa 2 người dùng
    @GetMapping("/between")
    public ResponseEntity<List<MessageResponse>> getMessages(
            @RequestParam Long user1Id,
            @RequestParam Long user2Id
    ) {
        return ResponseEntity.ok(messageService.getMessages(user1Id, user2Id));
    }

    // Lấy tin nhắn theo conversationId
    @GetMapping("/conversation/{conversationId}")
    public ResponseEntity<List<MessageResponse>> getMessagesByConversation(
            @PathVariable Long conversationId
    ) {
        return ResponseEntity.ok(messageService.getMessagesByConversation(conversationId));
    }

    // Xoá tin nhắn
    @DeleteMapping("/{messageId}")
    public ResponseEntity<?> deleteMessage(@PathVariable Long messageId) {
        messageService.deleteMessage(messageId);
        return ResponseEntity.ok("Message deleted");
    }
}
