package org.example.socialmediabe.controller;

import org.example.socialmediabe.dto.request.ChatConversationRequest;
import org.example.socialmediabe.dto.request.ChatMessageRequest;
import org.example.socialmediabe.dto.response.ChatConversationResponse;
import org.example.socialmediabe.entity.ChatConversation;
import org.example.socialmediabe.entity.ChatMessage;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.security.CustomUserDetails;
import org.example.socialmediabe.service.ChatConversationService;
import org.example.socialmediabe.service.ChatMessageService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chatbot")
public class ChatbotController {
    private final ChatConversationService chatConversationService;
    private final ChatMessageService chatMessageService;

    public ChatbotController(ChatConversationService chatConversationService, ChatMessageService chatMessageService) {
        this.chatConversationService = chatConversationService;
        this.chatMessageService = chatMessageService;
    }

    @PostMapping("/message/save-message")
    public ResponseEntity<?> saveMessage(@RequestBody ChatMessageRequest chatMessageRequest) {
        try {
            ChatMessage res = chatMessageService.saveMessage(chatMessageRequest);
            return ResponseEntity.ok().body(res);
        } catch (AppException e) {
            System.out.println(e);
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/conversation")
    public ResponseEntity<?> getAllConversations () {
        try {
            List<ChatConversation> res = chatConversationService.getConversations();
            return ResponseEntity.ok().body(res);
        } catch (AppException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/conversation/{conversationId}")
    public ResponseEntity<?> getConversationById ( @PathVariable Long conversationId) {
        try {
            ChatConversationResponse res = chatConversationService.findById(conversationId);
            return ResponseEntity.ok().body(res);
        } catch (AppException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }

    }

}
