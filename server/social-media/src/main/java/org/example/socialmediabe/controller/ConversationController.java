package org.example.socialmediabe.controller;

import org.example.socialmediabe.dto.response.ConversationResponse;
import org.example.socialmediabe.service.ConversationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conversations")
public class ConversationController {

    private ConversationService conversationService;

    public ConversationController(ConversationService conversationService) {
        this.conversationService = conversationService;
    }

    // Lấy tất cả cuộc trò chuyện của 1 user
    @GetMapping("/{userId}")
    public ResponseEntity<List<ConversationResponse>> getConversations(@PathVariable Long userId) {
        return ResponseEntity.ok(conversationService.getConversations(userId));
    }

    // Xoá cuộc trò chuyện theo id
    @DeleteMapping("/{conversationId}")
    public ResponseEntity<?> deleteConversation(@PathVariable Long conversationId) {
        conversationService.deleteConversation(conversationId);
        return ResponseEntity.ok("Deleted successfully");
    }
}
