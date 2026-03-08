package org.example.socialmediabe.utils;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
public class CloudinaryService {

    private final Cloudinary cloudinary;

    public CloudinaryService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    public String uploadFile(MultipartFile file) throws IOException {
        Map result = cloudinary.uploader().upload(file.getBytes(),
                ObjectUtils.asMap());

        return result.get("url").toString();
    }

    public String uploadVideo(MultipartFile file) throws IOException {
        Map result = cloudinary.uploader().upload(file.getBytes(),
                ObjectUtils.asMap(
                        "resource_type", "video"
                ));

        return result.get("url").toString();
    }
}
