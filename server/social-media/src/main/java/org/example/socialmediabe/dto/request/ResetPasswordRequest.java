package org.example.socialmediabe.dto.request;

import lombok.Data;

@Data
public class ResetPasswordRequest {
    private String resetToken;
    private String password;
    private String confirmPassword;
}
