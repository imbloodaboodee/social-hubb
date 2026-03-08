package org.example.socialmediabe.controller;

import org.example.socialmediabe.entity.Reaction;
import org.example.socialmediabe.service.ReactionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reactions")
public class ReactionController {

    private final ReactionService reactionService;

    public ReactionController(ReactionService reactionService) {
        this.reactionService = reactionService;
    }

    @PostMapping
    public ResponseEntity<?> addReaction(@RequestBody Map<String, Long> reactionRequest) {
        reactionService.addReaction(reactionRequest.get("userId"), reactionRequest.get("postId"));
        return ResponseEntity.ok().body("Reaction added");
    }
}
