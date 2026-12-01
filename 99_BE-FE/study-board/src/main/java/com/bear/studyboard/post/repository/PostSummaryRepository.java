package com.bear.studyboard.post.repository;

import com.bear.studyboard.post.entity.PostSummary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PostSummaryRepository extends JpaRepository<PostSummary, Long> {

    Optional<PostSummary> findByStudyPostId(long postId);

    // 엔티티를 읽어서 지운다(QuizRepository 와 같은 방식). 영속성 컨텍스트와 어긋나지 않는다.
    void deleteByStudyPostId(long postId);
}
