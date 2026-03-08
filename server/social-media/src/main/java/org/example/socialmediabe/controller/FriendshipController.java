package org.example.socialmediabe.controller;

import org.example.socialmediabe.dto.response.FriendshipResponse;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.service.FriendshipService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/friendships")
public class FriendshipController {

    private final FriendshipService friendshipService;

    public FriendshipController(FriendshipService friendshipService) {
        this.friendshipService = friendshipService;
    }

    @PostMapping("/send")
    public ResponseEntity<?> sendFriendRequest(@RequestParam Long userId, @RequestParam Long friendId) {
        try {
            friendshipService.sendFriendRequest(userId, friendId);
            return ResponseEntity.ok("Yêu cầu kết bạn đã được gửi");
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
    }

    @PostMapping("/accept/{friendshipId}")
    public ResponseEntity<?> acceptFriendRequest(@PathVariable Long friendshipId) {
        try {
            friendshipService.acceptFriendRequest(friendshipId);
            return ResponseEntity.ok("Đã chấp nhận lời mời kết bạn");
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
    }

    @PostMapping("/reject/{friendshipId}")
    public ResponseEntity<?> rejectFriendRequest(@PathVariable Long friendshipId) {
        try {
            friendshipService.rejectFriendRequest(friendshipId);
            return ResponseEntity.ok("Đã từ chối lời mời kết bạn");
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
    }

    @DeleteMapping("/delete/{friendshipId}")
    public ResponseEntity<?> deleteFriendRequest(@PathVariable Long friendshipId) {
        try {
            friendshipService.deleteFriendRequest(friendshipId);
            return ResponseEntity.ok("Đã xóa lời mời kết bạn");
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
    }

    @PostMapping("/block")
    public ResponseEntity<?> blockFriend(@RequestParam Long userId, @RequestParam Long friendId) {
        try {
            friendshipService.blockFriend(userId, friendId);
            return ResponseEntity.ok("Đã chặn người dùng");
        } catch (AppException e) {
            return ResponseEntity.status(e.getCode()).body(e.getMessage());
        }
    }

    @GetMapping("/pending/{userId}")
    public ResponseEntity<List<FriendshipResponse>> getPendingRequests(@PathVariable Long userId) {
        List<FriendshipResponse> pendingRequests = friendshipService.getPendingRequests(userId);
        return ResponseEntity.ok(pendingRequests);
    }
}
