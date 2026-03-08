package org.example.socialmediabe.repository;

import org.example.socialmediabe.entity.ChatConversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ChatConversationRepository extends JpaRepository<ChatConversation, Long> {

    @Query("select c from ChatConversation c where c.user.id = :userId")
    List<ChatConversation> findByUserId(@Param("userId") Long userId);


}
