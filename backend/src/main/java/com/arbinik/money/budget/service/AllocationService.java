package com.arbinik.money.budget.service;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.budget.dto.AllocateMoneyRequest;
import com.arbinik.money.budget.dto.AllocationSummaryDto;
import com.arbinik.money.budget.dto.CategoryAllocationDto;
import com.arbinik.money.budget.entity.CategoryAllocation;
import com.arbinik.money.budget.entity.FinancialCategory;
import com.arbinik.money.budget.repository.CategoryAllocationRepository;
import com.arbinik.money.budget.repository.FinancialCategoryRepository;
import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AllocationService {

    private static final Logger log = LoggerFactory.getLogger(AllocationService.class);

    private final CategoryAllocationRepository allocationRepository;
    private final WalletRepository walletRepository;
    private final FinancialCategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public AllocationService(
            CategoryAllocationRepository allocationRepository,
            WalletRepository walletRepository,
            FinancialCategoryRepository categoryRepository,
            UserRepository userRepository) {
        this.allocationRepository = allocationRepository;
        this.walletRepository = walletRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public AllocationSummaryDto getAllocationSummary(UUID userId, UUID walletId, String periodMonth) {
        Wallet wallet = walletRepository.findById(walletId)
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + walletId));

        if (!wallet.getUser().getId().equals(userId)) {
            throw new BusinessException("You do not own this wallet");
        }

        List<CategoryAllocation> allocations = allocationRepository.findByWalletIdAndPeriodMonth(walletId, periodMonth);
        long totalAllocated = allocations.stream().mapToLong(CategoryAllocation::getAllocatedAmount).sum();
        long availableBalance = wallet.getAvailableBalance();
        long unallocated = Math.max(0L, availableBalance - totalAllocated);

        AllocationSummaryDto summary = new AllocationSummaryDto();
        summary.setWalletId(wallet.getId());
        summary.setWalletNumber(wallet.getWalletNumber());
        summary.setCurrency(wallet.getCurrency());
        summary.setTotalBalance(availableBalance);
        summary.setTotalAllocated(totalAllocated);
        summary.setTotalUnallocated(unallocated);
        summary.setPeriodMonth(periodMonth);

        List<CategoryAllocationDto> allocationDtos = allocations.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
        summary.setAllocations(allocationDtos);

        return summary;
    }

    @Transactional(readOnly = true)
    public List<CategoryAllocationDto> getUserAllocationsForPeriod(UUID userId, String periodMonth) {
        List<CategoryAllocation> allocations = allocationRepository.findWithDetailsByUserIdAndPeriod(userId, periodMonth);
        return allocations.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public AllocationSummaryDto allocateMoney(UUID userId, AllocateMoneyRequest request) {
        Wallet wallet = walletRepository.findById(request.getWalletId())
                .orElseThrow(() -> new ResourceNotFoundException("Wallet not found with id: " + request.getWalletId()));

        if (!wallet.getUser().getId().equals(userId)) {
            throw new BusinessException("You do not own this wallet");
        }

        FinancialCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Financial category not found with id: " + request.getCategoryId()));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        // Find existing allocation for this wallet & category & month if any
        Optional<CategoryAllocation> existingOpt = allocationRepository.findByWalletIdAndCategoryIdAndPeriodMonth(
                wallet.getId(), category.getId(), request.getPeriodMonth());

        // Calculate total allocated from this wallet excluding current category's previous allocation
        List<CategoryAllocation> currentAllocations = allocationRepository.findByWalletIdAndPeriodMonth(wallet.getId(), request.getPeriodMonth());
        long otherAllocatedSum = currentAllocations.stream()
                .filter(a -> !a.getCategory().getId().equals(category.getId()))
                .mapToLong(CategoryAllocation::getAllocatedAmount)
                .sum();

        long newTotalAllocated = otherAllocatedSum + request.getAllocatedAmount();
        long walletBalance = wallet.getAvailableBalance();

        if (newTotalAllocated > walletBalance) {
            long remainingCanAllocate = Math.max(0L, walletBalance - otherAllocatedSum);
            throw new BusinessException(String.format(
                    "Cannot allocate %s %s. Total allocations (%s) would exceed wallet balance (%s). Max allocatable for this category is %s.",
                    request.getAllocatedAmount() / 100.0, wallet.getCurrency(),
                    newTotalAllocated / 100.0, walletBalance / 100.0,
                    remainingCanAllocate / 100.0));
        }

        CategoryAllocation allocation;
        if (existingOpt.isPresent()) {
            allocation = existingOpt.get();
            allocation.setAllocatedAmount(request.getAllocatedAmount());
            allocation.setNotes(request.getNotes());
            allocation.setUpdatedAt(Instant.now());
        } else {
            allocation = new CategoryAllocation(
                    user,
                    wallet,
                    category,
                    request.getAllocatedAmount(),
                    request.getPeriodMonth(),
                    request.getNotes()
            );
        }

        allocationRepository.save(allocation);
        log.info("Smart money allocation updated: user={}, wallet={}, category={}, amount={} {}, period={}",
                userId, wallet.getWalletNumber(), category.getName(), request.getAllocatedAmount(), wallet.getCurrency(), request.getPeriodMonth());

        return getAllocationSummary(userId, wallet.getId(), request.getPeriodMonth());
    }

    private CategoryAllocationDto mapToDto(CategoryAllocation a) {
        CategoryAllocationDto dto = new CategoryAllocationDto();
        dto.setId(a.getId());
        dto.setWalletId(a.getWallet().getId());
        dto.setWalletNumber(a.getWallet().getWalletNumber());
        dto.setWalletCurrency(a.getWallet().getCurrency());
        dto.setCategoryId(a.getCategory().getId());
        dto.setCategoryName(a.getCategory().getName());
        dto.setCategoryIcon(a.getCategory().getIcon());
        dto.setCategoryColor(a.getCategory().getColor());
        dto.setAllocatedAmount(a.getAllocatedAmount());
        dto.setPeriodMonth(a.getPeriodMonth());
        dto.setNotes(a.getNotes());
        return dto;
    }
}
