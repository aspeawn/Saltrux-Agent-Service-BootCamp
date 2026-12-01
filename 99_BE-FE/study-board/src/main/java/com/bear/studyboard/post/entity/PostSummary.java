package com.bear.studyboard.post.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 게시글의 AI 요약. 게시글마다 하나만 둔다(study_post_id UNIQUE).
 * 다시 요약하면 이 행을 새 결과로 바꾸고, 글의 제목이나 본문이 바뀌면 지운다.
 */
@Entity
@Table(name = "post_summaries")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PostSummary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "study_post_id", nullable = false, unique = true)
    private StudyPost studyPost;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String summary;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public PostSummary(StudyPost studyPost, String summary, LocalDateTime createdAt) {
        this.studyPost = studyPost;
        this.summary = summary;
        this.createdAt = createdAt;
    }

    public void replace(String summary, LocalDateTime createdAt) {
        this.summary = summary;
        this.createdAt = createdAt;
    }
}
