package com.arbinik.money.budget.service;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.budget.dto.CategoryDto;
import com.arbinik.money.budget.dto.CreateCategoryRequest;
import com.arbinik.money.budget.dto.SubcategoryDto;
import com.arbinik.money.budget.entity.FinancialCategory;
import com.arbinik.money.budget.entity.FinancialSubcategory;
import com.arbinik.money.budget.repository.FinancialCategoryRepository;
import com.arbinik.money.budget.repository.FinancialSubcategoryRepository;
import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    private static final Logger log = LoggerFactory.getLogger(CategoryService.class);

    private final FinancialCategoryRepository categoryRepository;
    private final FinancialSubcategoryRepository subcategoryRepository;
    private final UserRepository userRepository;

    public CategoryService(
            FinancialCategoryRepository categoryRepository,
            FinancialSubcategoryRepository subcategoryRepository,
            UserRepository userRepository) {
        this.categoryRepository = categoryRepository;
        this.subcategoryRepository = subcategoryRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> getCategoriesForUser(UUID userId) {
        List<FinancialCategory> categories = categoryRepository.findActiveCategoriesForUser(userId);
        return categories.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public CategoryDto createCustomCategory(UUID userId, CreateCategoryRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        String code = request.getCode() != null && !request.getCode().isBlank()
                ? request.getCode().toUpperCase().trim().replace(" ", "_")
                : request.getName().toUpperCase().trim().replace(" ", "_");

        FinancialCategory category = new FinancialCategory(
                user,
                request.getName().trim(),
                code,
                request.getIcon() != null ? request.getIcon() : "category",
                request.getColor() != null ? request.getColor() : "#60A5FA",
                request.getType() != null ? request.getType() : "CUSTOM",
                false,
                100
        );

        FinancialCategory saved = categoryRepository.save(category);

        if (request.getSubcategories() != null && !request.getSubcategories().isEmpty()) {
            for (String subName : request.getSubcategories()) {
                if (subName != null && !subName.isBlank()) {
                    String subCode = subName.toUpperCase().trim().replace(" ", "_");
                    FinancialSubcategory subcategory = new FinancialSubcategory(
                            saved,
                            subName.trim(),
                            subCode,
                            null,
                            false
                    );
                    subcategoryRepository.save(subcategory);
                    saved.getSubcategories().add(subcategory);
                }
            }
        }

        log.info("Created custom financial category {} for user {}", saved.getName(), userId);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteCustomCategory(UUID userId, UUID categoryId) {
        FinancialCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + categoryId));

        if (category.isSystemDefault()) {
            throw new BusinessException("System default categories cannot be deleted");
        }

        if (category.getUser() == null || !category.getUser().getId().equals(userId)) {
            throw new BusinessException("You do not have permission to delete this category");
        }

        categoryRepository.delete(category);
        log.info("Deleted custom financial category {} for user {}", categoryId, userId);
    }

    public CategoryDto mapToDto(FinancialCategory category) {
        CategoryDto dto = new CategoryDto(
                category.getId(),
                category.getUser() != null ? category.getUser().getId() : null,
                category.getName(),
                category.getCode(),
                category.getIcon(),
                category.getColor(),
                category.getType(),
                category.isSystemDefault(),
                category.getDisplayOrder()
        );

        List<SubcategoryDto> subDtos = category.getSubcategories().stream()
                .map(s -> new SubcategoryDto(
                        s.getId(),
                        category.getId(),
                        s.getName(),
                        s.getCode(),
                        s.getDescription(),
                        s.isSystemDefault()
                ))
                .collect(Collectors.toList());

        dto.setSubcategories(subDtos);
        return dto;
    }
}
