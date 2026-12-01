package com.bear.studyboard.post.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class PostSummaryResponseDTO {

    private long postId;
    private String title;
    private String summary;
    // 요약을 만든 시각
    private LocalDateTime createdAt;
}
