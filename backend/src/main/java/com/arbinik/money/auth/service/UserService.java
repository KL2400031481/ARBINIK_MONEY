package com.arbinik.money.auth.service;

import com.arbinik.money.auth.dto.UpdateProfileRequest;
import com.arbinik.money.auth.dto.UserProfileResponse;
import com.arbinik.money.auth.entity.AuditLog;
import com.arbinik.money.auth.entity.Role;
import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.entity.UserProfile;
import com.arbinik.money.auth.repository.AuditLogRepository;
import com.arbinik.money.auth.repository.UserProfileRepository;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final AuditLogRepository auditLogRepository;

    public UserService(
            UserRepository userRepository,
            UserProfileRepository userProfileRepository,
            AuditLogRepository auditLogRepository) {
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUserProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        UserProfile profile = userProfileRepository.findById(userId)
                .orElse(new UserProfile(userId, null, null, null, "IND"));

        Set<String> roles = user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toSet());

        return new UserProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getStatus(),
                profile.getPhoneNumber(),
                profile.getAddressLine1(),
                profile.getCity(),
                profile.getCountry(),
                profile.getTimezone(),
                profile.getTimeFormat(),
                profile.getDateFormat(),
                profile.getKycStatus(),
                profile.getRiskScore(),
                roles,
                user.getCreatedAt()
        );
    }

    @Transactional
    public UserProfileResponse updateProfile(UUID userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        UserProfile profile = userProfileRepository.findById(userId)
                .orElseGet(() -> new UserProfile(userId, null, null, null, "IND"));

        if (request.getPhoneNumber() != null) {
            profile.setPhoneNumber(request.getPhoneNumber().trim());
        }
        if (request.getAddressLine1() != null) {
            profile.setAddressLine1(request.getAddressLine1().trim());
        }
        if (request.getCity() != null) {
            profile.setCity(request.getCity().trim());
        }
        if (request.getCountry() != null) {
            profile.setCountry(request.getCountry().trim().toUpperCase());
        }
        if (request.getTimezone() != null && !request.getTimezone().isBlank()) {
            profile.setTimezone(request.getTimezone().trim());
        }
        if (request.getTimeFormat() != null && !request.getTimeFormat().isBlank()) {
            profile.setTimeFormat(request.getTimeFormat().trim());
        }
        if (request.getDateFormat() != null && !request.getDateFormat().isBlank()) {
            profile.setDateFormat(request.getDateFormat().trim());
        }
        profile.setUpdatedAt(Instant.now());
        UserProfile savedProfile = userProfileRepository.save(profile);

        auditLogRepository.save(new AuditLog(
                userId,
                "USER_PROFILE_UPDATED",
                "UserProfile",
                userId.toString(),
                "Profile and timezone preferences updated",
                "127.0.0.1"
        ));

        Set<String> roles = user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toSet());

        return new UserProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getStatus(),
                savedProfile.getPhoneNumber(),
                savedProfile.getAddressLine1(),
                savedProfile.getCity(),
                savedProfile.getCountry(),
                savedProfile.getTimezone(),
                savedProfile.getTimeFormat(),
                savedProfile.getDateFormat(),
                savedProfile.getKycStatus(),
                savedProfile.getRiskScore(),
                roles,
                user.getCreatedAt()
        );
    }
}
