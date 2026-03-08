package org.example.socialmediabe;

import org.mp4parser.IsoFile;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;

@SpringBootApplication
public class SocialMediaBeApplication {

    public static void main(String[] args) throws IOException {
        SpringApplication.run(SocialMediaBeApplication.class, args);
    }
}