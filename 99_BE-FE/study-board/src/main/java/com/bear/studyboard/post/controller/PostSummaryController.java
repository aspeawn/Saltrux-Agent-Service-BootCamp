package com.bear.studyboard.post.controller;

import com.bear.studyboard.common.dto.ApiResponse;
import com.bear.studyboard.post.dto.PostSummaryResponseDTO;
import com.bear.studyboard.post.service.PostSummaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostSummaryController {

    private final PostSummaryService postSummaryService;

    /** 저장된 요약 조회. 요약이 아직 없으면 200 과 data: null 을 돌려준다. */
    @GetMapping("/{postId}/summary")
    public ResponseEntity<ApiResponse<PostSummaryResponseDTO>> findSummary(@PathVariable long postId) {

        PostSummaryResponseDTO summary = postSummaryService.findSummary(postId);
        String message = summary == null ? "저장된 요약이 없습니다." : "요약 조회 완료";

        return ResponseEntity.ok(ApiResponse.of(HttpStatus.OK, message, summary));
    }

    /** AI 로 요약을 만들어 저장한다. 이미 있으면 새 결과로 바꾼다. */
    @PostMapping("/{postId}/summary")
    public ResponseEntity<ApiResponse<PostSummaryResponseDTO>> summary(@PathVariable long postId) {

        PostSummaryResponseDTO summary = postSummaryService.summarize(postId);

        ApiResponse<PostSummaryResponseDTO> response = ApiResponse.of(HttpStatus.OK, "게시글 요약완료", summary);

        return ResponseEntity.ok(response);
    }
}
