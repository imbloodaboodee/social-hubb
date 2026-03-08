package org.example.socialmediabe.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.web.bind.annotation.GetMapping;

@AllArgsConstructor
@Getter
public class AppException extends Exception {
    private int code;
    private String message;
}
