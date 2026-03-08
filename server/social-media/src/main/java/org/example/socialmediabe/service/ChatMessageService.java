package org.example.socialmediabe.service;

import org.example.socialmediabe.dto.request.ChatMessageRequest;
import org.example.socialmediabe.entity.ChatMessage;
import org.example.socialmediabe.exception.AppException;

public interface ChatMessageService {
    ChatMessage saveMessage (ChatMessageRequest chatMessageRequest) throws AppException;
}
