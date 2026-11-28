package com.arbinik.money.auth.controller;

import com.arbinik.money.auth.dto.UpdateProfileRequest;
import com.arbinik.money.auth.dto.UserProfileResponse;
import com.arbinik.money.auth.service.UserService;
import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
@Tag(name = "User Management", description = "Endpoints for viewing and updating user profiles and KYC details")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    @Operation(summary = "Get current user profile", description = "Retrieves the authenticated user's profile, KYC status, and security roles.")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getCurrentUser(@AuthenticationPrincipal SecurityUser currentUser) {
        UserProfileResponse response = userService.getCurrentUserProfile(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PutMapping("/me")
    @Operation(summary = "Update profile details", description = "Updates address, phone number, city, and timezone preferences for the authenticated user.")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateProfile(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody UpdateProfileRequest request) {
        UserProfileResponse response = userService.updateProfile(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Profile updated successfully", response));
    }

    @PutMapping("/preferences")
    @Operation(summary = "Update regional & timezone preferences", description = "Persists user country, IANA timezone, 12h/24h time format, and date format preferences.")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updatePreferences(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody UpdateProfileRequest request) {
        UserProfileResponse response = userService.updateProfile(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Timezone preferences saved successfully", response));
    }

    @GetMapping("/preferences")
    @Operation(summary = "Get user timezone preferences", description = "Retrieves country, IANA timezone, and date/time format preferences for the authenticated user.")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getPreferences(@AuthenticationPrincipal SecurityUser currentUser) {
        UserProfileResponse response = userService.getCurrentUserProfile(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
