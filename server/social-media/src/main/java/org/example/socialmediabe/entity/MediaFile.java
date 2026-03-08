package org.example.socialmediabe.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.socialmediabe.entity.enumeration.MediaType;
import org.hibernate.annotations.CreationTimestamp;

import java.sql.Timestamp;

@Entity
@Table(name = "media_file")
@AllArgsConstructor
@NoArgsConstructor
@Data
public class MediaFile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fileUrl;

    @Column(nullable = false)
    private String fileType;

    @Column(nullable = false)
    private Long referenceId; // ID của user, post, comment hoặc message

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MediaType mediaType; // USER, POST, MESSAGE, COMMENT

    @CreationTimestamp
    @Column(updatable = false)
    private Timestamp createdAt;
}

