package com.arbinik.money.ai.repository;

import com.arbinik.money.ai.entity.AiMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AiMessageRepository extends JpaRepository<AiMessage, UUID> {

    List<AiMessage> findByConversationIdOrderByCreatedAtAsc(UUID conversationId);

    Page<AiMessage> findByConversationIdOrderByCreatedAtDesc(UUID conversationId, Pageable pageable);

    @Query("SELECT m FROM AiMessage m WHERE m.conversation.userId = :userId ORDER BY m.createdAt DESC")
    Page<AiMessage> findRecentMessagesByUserId(@Param("userId") UUID userId, Pageable pageable);
}
