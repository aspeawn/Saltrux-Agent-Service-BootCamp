package com.bear.studyboard.category.controller;

import com.bear.studyboard.category.dto.CategoryResponseDTO;
import com.bear.studyboard.category.dto.CreateCategoryRequestDTO;
import com.bear.studyboard.category.service.CategoryService;
import com.bear.studyboard.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponseDTO>>> findCategories() {
        List<CategoryResponseDTO> categories = categoryService.findCategories();
        return ResponseEntity.ok(ApiResponse.of(HttpStatus.OK, "카테고리 목록 조회 완료", categories));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CategoryResponseDTO>> createCategory(
            @RequestBody CreateCategoryRequestDTO request
    ) {
        CategoryResponseDTO category = categoryService.createCategory(request);
        HttpStatus status = HttpStatus.CREATED;
        return ResponseEntity.status(status)
                .body(ApiResponse.of(status, "카테고리 등록 완료", category));
    }
}
