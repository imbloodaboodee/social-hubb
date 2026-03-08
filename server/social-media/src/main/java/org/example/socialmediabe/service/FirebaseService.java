package org.example.socialmediabe.service;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

public interface FirebaseService {
    String upload(MultipartFile file) throws IOException;
    void delete(String url);
}
