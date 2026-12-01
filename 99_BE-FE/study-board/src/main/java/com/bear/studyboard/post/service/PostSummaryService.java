package com.bear.studyboard.post.service;

import com.bear.studyboard.common.error.BusinessException;
import com.bear.studyboard.common.error.ErrorCode;
import com.bear.studyboard.post.dto.PostDetailResponseDTO;
import com.bear.studyboard.post.dto.PostSummaryResponseDTO;
import com.bear.studyboard.post.entity.PostSummary;
import com.bear.studyboard.post.entity.StudyPost;
import com.bear.studyboard.post.repository.PostSummaryRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDateTime;
import java.util.Objects;

@Service
public class PostSummaryService {

    private final StudyPostService studyPostService;
    private final PostSummaryRepository postSummaryRepository;
    private final TransactionTemplate transactionTemplate;
    private final ChatClient chatClient;

    private final Resource systemPrompt;
    private final Resource userPrompt;

    public PostSummaryService(
            StudyPostService studyPostService,
            PostSummaryRepository postSummaryRepository,
            TransactionTemplate transactionTemplate,
            ChatClient chatClient,
            @Value("classpath:/prompt/summary/system.st") Resource systemPrompt,
            @Value("classpath:/prompt/summary/user.st") Resource userPrompt) {
        this.studyPostService = studyPostService;
        this.postSummaryRepository = postSummaryRepository;
        this.transactionTemplate = transactionTemplate;
        this.chatClient = chatClient;
        this.systemPrompt = systemPrompt;
        this.userPrompt = userPrompt;
    }

    /**
     * 저장된 요약을 읽는다. AI 를 부르지 않는다.
     * 게시글이 없으면 POST_NOT_FOUND, 게시글은 있는데 요약이 없으면 null 을 돌려준다.
     */
    @Transactional(readOnly = true)
    public PostSummaryResponseDTO findSummary(long postId) {
        StudyPost post = studyPostService.findRequiredPost(postId);
        return postSummaryRepository.findByStudyPostId(postId)
                .map(saved -> toResponse(post, saved))
                .orElse(null);
    }

    /**
     * AI 로 요약을 만들어 저장한다. 이미 요약이 있으면 새 결과로 바꾼다.
     * AI 호출(10~20초)은 트랜잭션 밖에서 하고, 성공했을 때만 저장한다.
     * 그래서 AI 가 실패하면 기존 요약은 그대로 남는다.
     */
    public PostSummaryResponseDTO summarize(long postId) {

        PostDetailResponseDTO postDto = studyPostService.findPost(postId);
        String summary = requestSummary(postDto);

        try {
            return transactionTemplate.execute(status -> save(postId, postDto.getUpdatedAt(), summary));
        } catch (DataIntegrityViolationException exception) {
            // 같은 글을 동시에 처음 요약해서 다른 요청이 먼저 행을 넣은 경우: 그 행을 바꾼다
            return transactionTemplate.execute(status -> save(postId, postDto.getUpdatedAt(), summary));
        }
    }

    private String requestSummary(PostDetailResponseDTO postDto) {
        String content = "제목 : " + postDto.getTitle() + System.lineSeparator() + postDto.getContent();
        String summary;

        try {
            ChatClient.ChatClientRequestSpec request = chatClient.prompt()
                    .system(systemPrompt)
                    .user(user -> user
                            .text(userPrompt)
                            .param("post", content));

            ChatClient.CallResponseSpec response = request.call();

            summary = response.content();
        } catch (RuntimeException exception) {

            throw new BusinessException(ErrorCode.AI_REQUEST_FAILED, "잠시후 다시 시도하세요..");
        }

        if (summary == null || summary.isBlank()) {
            throw new BusinessException(ErrorCode.AI_RESPONSE_INVALID, "요약결과가 비어있습니다.");
        }
        return summary;
    }

    private PostSummaryResponseDTO save(long postId, LocalDateTime readUpdatedAt, String summary) {
        StudyPost post = studyPostService.findRequiredPost(postId);

        // AI 가 요약하는 동안 글이 수정됐으면 옛 본문의 요약이므로 저장하지 않는다
        if (!Objects.equals(post.getUpdatedAt(), readUpdatedAt)) {
            throw new BusinessException(ErrorCode.POST_CHANGED_DURING_SUMMARY);
        }

        LocalDateTime now = LocalDateTime.now();
        PostSummary saved = postSummaryRepository.findByStudyPostId(postId)
                .map(existing -> {
                    existing.replace(summary, now);
                    return existing;
                })
                .orElseGet(() -> postSummaryRepository.saveAndFlush(new PostSummary(post, summary, now)));

        return toResponse(post, saved);
    }

    private PostSummaryResponseDTO toResponse(StudyPost post, PostSummary saved) {
        return new PostSummaryResponseDTO(post.getId(), post.getTitle(), saved.getSummary(), saved.getCreatedAt());
    }
}
