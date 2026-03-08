package org.example.socialmediabe.repository;

import org.example.socialmediabe.entity.MediaFile;
import org.example.socialmediabe.entity.enumeration.MediaType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MediaFileRepository extends JpaRepository<MediaFile, Long> {

    @Query("SELECT m.fileUrl FROM MediaFile m WHERE m.referenceId = :postId")
    List<String> findMediaUrlsByPostId(@Param("postId") Long postId);

    List<MediaFile> findByReferenceIdAndMediaType(Long referenceId, MediaType mediaType);

    void deleteByReferenceIdAndMediaType(Long referenceId, MediaType mediaType);

    void deleteByReferenceId(Long referenceId);
}
