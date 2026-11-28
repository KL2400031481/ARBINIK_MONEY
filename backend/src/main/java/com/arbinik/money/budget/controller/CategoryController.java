package com.arbinik.money.budget.controller;

import com.arbinik.money.budget.dto.CategoryDto;
import com.arbinik.money.budget.dto.CreateCategoryRequest;
import com.arbinik.money.budget.service.CategoryService;
import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/categories")
@Tag(name = "Financial Categories", description = "Endpoints for managing default and user-defined financial categories")
@SecurityRequirement(name = "bearerAuth")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    @Operation(summary = "List categories", description = "Returns system default and user-defined financial categories")
    public ResponseEntity<ApiResponse<List<CategoryDto>>> getCategories(@AuthenticationPrincipal SecurityUser currentUser) {
        List<CategoryDto> categories = categoryService.getCategoriesForUser(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok(categories));
    }

    @PostMapping
    @Operation(summary = "Create custom category", description = "Allows user to create a customized financial category and subcategories")
    public ResponseEntity<ApiResponse<CategoryDto>> createCategory(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody CreateCategoryRequest request) {
        CategoryDto category = categoryService.createCustomCategory(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Category created successfully", category));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete custom category", description = "Deletes a custom category owned by the authenticated user")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(
            @AuthenticationPrincipal SecurityUser currentUser,
            @PathVariable UUID id) {
        categoryService.deleteCustomCategory(currentUser.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Category deleted successfully", null));
    }
}
