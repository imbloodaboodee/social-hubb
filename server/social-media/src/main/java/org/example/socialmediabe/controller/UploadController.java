package org.example.socialmediabe.controller;

import org.example.socialmediabe.service.FirebaseService;
import org.example.socialmediabe.utils.CloudinaryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/upload")
public class UploadController {

    private final FirebaseService firebaseService;

    private final CloudinaryService cloudinaryService;

    public UploadController(FirebaseService firebaseService, CloudinaryService cloudinaryService) {
        this.firebaseService = firebaseService;
        this.cloudinaryService = cloudinaryService;
    }

    @PostMapping("/images")
    public ResponseEntity<?> uploadImages(@RequestParam("files") MultipartFile[] multipartFiles) {
        List<String> urls = new ArrayList<>();
        for (MultipartFile file : multipartFiles) {
            try {
                String imageUrl = cloudinaryService.uploadFile(file);
                urls.add(imageUrl);
            } catch (IOException e) {
                return ResponseEntity.badRequest().body(e.getMessage());
            }
        }
//        for (MultipartFile file : multipartFiles) {
//            String url;
//            try {
//                url = firebaseService.upload(file);
//            } catch (IOException e) {
//                return ResponseEntity.badRequest().body("Image upload failed");
//            }
//            urls.add(url);
//        }
        return ResponseEntity.ok(urls);
    }
}
