package com.arbinik.money.outbox.controller;

import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.outbox.dto.DeadLetterResponse;
import com.arbinik.money.outbox.service.DeadLetterService;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/dead-letters")
@Tag(name = "Dead Letter & Event Fault Tolerance", description = "Endpoints for inspecting quarantined failed events and executing manual replays")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
public class DeadLetterController {

    private final DeadLetterService deadLetterService;

    public DeadLetterController(DeadLetterService deadLetterService) {
        this.deadLetterService = deadLetterService;
    }

    @GetMapping
    @Operation(summary = "List unresolved dead-letter events", description = "Retrieves paginated list of quarantined outbox events that exceeded retry limits.")
    public ResponseEntity<ApiResponse<Page<DeadLetterResponse>>> listDeadLetters(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<DeadLetterResponse> response = deadLetterService.listUnresolved(pageable);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping("/{id}/replay")
    @Operation(summary = "Replay dead-letter event", description = "Resets retry count, transitions outbox event to PENDING, and triggers immediate republication.")
    public ResponseEntity<ApiResponse<DeadLetterResponse>> replayDeadLetter(
            @PathVariable UUID id,
            @AuthenticationPrincipal SecurityUser currentUser) {
        DeadLetterResponse response = deadLetterService.replayEvent(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Dead-letter event replayed successfully", response));
    }

    @PostMapping("/{id}/resolve")
    @Operation(summary = "Resolve dead-letter event manually", description = "Marks quarantined event as resolved with audit explanation.")
    public ResponseEntity<ApiResponse<DeadLetterResponse>> resolveDeadLetter(
            @PathVariable UUID id,
            @RequestBody(required = false) Map<String, String> body,
            @AuthenticationPrincipal SecurityUser currentUser) {
        String notes = body != null ? body.get("notes") : null;
        DeadLetterResponse response = deadLetterService.resolveManually(id, notes, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Dead-letter event resolved successfully", response));
    }
}
