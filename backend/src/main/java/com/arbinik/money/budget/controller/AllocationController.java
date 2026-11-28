package com.arbinik.money.budget.controller;

import com.arbinik.money.budget.dto.AllocateMoneyRequest;
import com.arbinik.money.budget.dto.AllocationSummaryDto;
import com.arbinik.money.budget.dto.CategoryAllocationDto;
import com.arbinik.money.budget.service.AllocationService;
import com.arbinik.money.common.response.ApiResponse;
import com.arbinik.money.security.user.SecurityUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/allocations")
@Tag(name = "Smart Money Allocation", description = "Endpoints for earmarking available wallet funds into financial categories")
@SecurityRequirement(name = "bearerAuth")
public class AllocationController {

    private final AllocationService allocationService;

    public AllocationController(AllocationService allocationService) {
        this.allocationService = allocationService;
    }

    @GetMapping
    @Operation(summary = "Get allocations for wallet or period", description = "Retrieves current allocations and unallocated wallet balance")
    public ResponseEntity<ApiResponse<AllocationSummaryDto>> getAllocations(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam UUID walletId,
            @RequestParam(required = false) String month) {
        String activeMonth = (month != null && !month.isBlank()) ? month : YearMonth.now().toString();
        AllocationSummaryDto summary = allocationService.getAllocationSummary(currentUser.getId(), walletId, activeMonth);
        return ResponseEntity.ok(ApiResponse.ok(summary));
    }

    @GetMapping("/period")
    @Operation(summary = "List user allocations for month", description = "Returns all category allocations for the user in the specified month")
    public ResponseEntity<ApiResponse<List<CategoryAllocationDto>>> getUserAllocations(
            @AuthenticationPrincipal SecurityUser currentUser,
            @RequestParam(required = false) String month) {
        String activeMonth = (month != null && !month.isBlank()) ? month : YearMonth.now().toString();
        List<CategoryAllocationDto> list = allocationService.getUserAllocationsForPeriod(currentUser.getId(), activeMonth);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PostMapping
    @Operation(summary = "Allocate money to category", description = "Earmarks wallet balance into category budget reservations without creating outside transactions")
    public ResponseEntity<ApiResponse<AllocationSummaryDto>> allocateMoney(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody AllocateMoneyRequest request) {
        AllocationSummaryDto summary = allocationService.allocateMoney(currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Money allocated successfully", summary));
    }
}
