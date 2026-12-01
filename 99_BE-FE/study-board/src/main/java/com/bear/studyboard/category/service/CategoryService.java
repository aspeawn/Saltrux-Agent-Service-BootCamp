package com.bear.studyboard.category.service;

import com.bear.studyboard.category.dto.CategoryResponseDTO;
import com.bear.studyboard.category.dto.CreateCategoryRequestDTO;
import com.bear.studyboard.category.entity.Category;
import com.bear.studyboard.category.repository.CategoryRepository;
import com.bear.studyboard.common.error.BusinessException;
import com.bear.studyboard.common.error.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private static final int NAME_MAX_LENGTH = 50;

    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<CategoryResponseDTO> findCategories() {
        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "name")).stream()
                .map(CategoryResponseDTO::from)
                .toList();
    }

    @Transactional
    public CategoryResponseDTO createCategory(CreateCategoryRequestDTO request) {
        String name = request == null || request.getName() == null ? "" : request.getName().strip();
        if (name.isEmpty() || name.length() > NAME_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "카테고리 이름은 1자 이상 50자 이하로 입력해주세요.");
        }

        // 이름 비교는 DB 정렬 규칙(대소문자 구분 없음)을 따른다. uq_categories_name 과 같은 기준이다.
        if (categoryRepository.existsByName(name)) {
            throw new BusinessException(ErrorCode.CATEGORY_NAME_DUPLICATE);
        }

        try {
            return CategoryResponseDTO.from(categoryRepository.saveAndFlush(new Category(name)));
        } catch (DataIntegrityViolationException exception) {
            // 확인과 저장 사이에 같은 이름이 먼저 들어온 경우
            throw new BusinessException(ErrorCode.CATEGORY_NAME_DUPLICATE);
        }
    }
}
