package com.bear.studyboard;

import com.bear.studyboard.category.entity.Category;
import com.bear.studyboard.category.repository.CategoryRepository;
import com.bear.studyboard.member.entity.Member;
import com.bear.studyboard.member.repository.MemberRepository;
import com.bear.studyboard.post.dto.CreatePostRequestDTO;
import com.bear.studyboard.post.dto.PostDetailResponseDTO;
import com.bear.studyboard.post.repository.PostSummaryRepository;
import com.bear.studyboard.post.service.StudyPostService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Answers;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.function.Consumer;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class CategoryAndSummaryApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private StudyPostService studyPostService;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private PostSummaryRepository postSummaryRepository;

    @MockitoBean(answers = Answers.RETURNS_DEEP_STUBS)
    private ChatClient chatClient;

    private PostDetailResponseDTO post;

    @BeforeEach
    void setUp() {
        Member author = memberRepository.save(new Member(
                "summary@example.com", "password-hash", "요약 작성자", LocalDateTime.now()
        ));
        Category category = categoryRepository.save(new Category("요약 카테고리"));
        post = studyPostService.createPost(new CreatePostRequestDTO(
                "요약 글", "요약 본문", category.getId(), author.getId(), null
        ));
    }

    @SuppressWarnings("unchecked")
    private void aiReturns(String summary) {
        when(chatClient.prompt().system(any(Resource.class)).user(any(Consumer.class)).call().content())
                .thenReturn(summary);
    }

    @Test
    void createsCategoryAndRejectsBadNames() throws Exception {
        mockMvc.perform(post("/api/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"  알고리즘  \"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").isNumber())
                .andExpect(jsonPath("$.data.name").value("알고리즘"));

        mockMvc.perform(post("/api/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"알고리즘\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.data.code").value("CATEGORY_NAME_DUPLICATE"));

        mockMvc.perform(post("/api/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"   \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.code").value("INVALID_INPUT"));

        mockMvc.perform(post("/api/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"%s\"}".formatted("가".repeat(51))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[?(@.name == '알고리즘')]").exists());
    }

    @Test
    void storesSummaryAndKeepsOnlyTheLatest() throws Exception {
        mockMvc.perform(get("/api/posts/{postId}/summary", post.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").doesNotExist());

        aiReturns("첫 요약");
        mockMvc.perform(post("/api/posts/{postId}/summary", post.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.summary").value("첫 요약"))
                .andExpect(jsonPath("$.data.createdAt").exists());

        mockMvc.perform(get("/api/posts/{postId}/summary", post.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.postId").value(post.getId()))
                .andExpect(jsonPath("$.data.title").value("요약 글"))
                .andExpect(jsonPath("$.data.summary").value("첫 요약"));

        aiReturns("두 번째 요약");
        mockMvc.perform(post("/api/posts/{postId}/summary", post.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.summary").value("두 번째 요약"));

        mockMvc.perform(get("/api/posts/{postId}/summary", post.getId()))
                .andExpect(jsonPath("$.data.summary").value("두 번째 요약"));
        assertThat(postSummaryRepository.count()).isEqualTo(1);
    }

    @Test
    void keepsSummaryWhenAiFails() throws Exception {
        aiReturns("남아야 할 요약");
        mockMvc.perform(post("/api/posts/{postId}/summary", post.getId()))
                .andExpect(status().isOk());

        aiReturns("   ");
        mockMvc.perform(post("/api/posts/{postId}/summary", post.getId()))
                .andExpect(status().isBadGateway());

        mockMvc.perform(get("/api/posts/{postId}/summary", post.getId()))
                .andExpect(jsonPath("$.data.summary").value("남아야 할 요약"));
    }

    @Test
    void deletesSummaryOnlyWhenTitleOrContentChanges() throws Exception {
        aiReturns("요약");
        mockMvc.perform(post("/api/posts/{postId}/summary", post.getId()))
                .andExpect(status().isOk());

        // 같은 제목을 다시 보내면 바뀐 것이 아니므로 요약이 남는다
        mockMvc.perform(patch("/api/posts/{postId}", post.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\": \"요약 글\", \"referenceUrl\": \"https://example.com\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/posts/{postId}/summary", post.getId()))
                .andExpect(jsonPath("$.data.summary").value("요약"));

        mockMvc.perform(patch("/api/posts/{postId}", post.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\": \"바뀐 본문\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/posts/{postId}/summary", post.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void deletesPostWithSummary() throws Exception {
        aiReturns("요약");
        mockMvc.perform(post("/api/posts/{postId}/summary", post.getId()))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/posts/{postId}", post.getId()))
                .andExpect(status().isNoContent());

        assertThat(postSummaryRepository.count()).isZero();
        mockMvc.perform(get("/api/posts/{postId}/summary", post.getId()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.data.code").value("POST_NOT_FOUND"));
    }
}
