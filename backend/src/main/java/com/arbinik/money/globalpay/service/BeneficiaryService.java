package com.arbinik.money.globalpay.service;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.entity.UserProfile;
import com.arbinik.money.auth.repository.UserProfileRepository;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.common.exception.BusinessException;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.globalpay.dto.BeneficiaryDto;
import com.arbinik.money.globalpay.dto.CreateBeneficiaryRequest;
import com.arbinik.money.globalpay.entity.Beneficiary;
import com.arbinik.money.globalpay.repository.BeneficiaryRepository;
import com.arbinik.money.wallet.entity.Wallet;
import com.arbinik.money.wallet.repository.WalletRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class BeneficiaryService {

    private final BeneficiaryRepository beneficiaryRepository;
    private final WalletRepository walletRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;

    public BeneficiaryService(
            BeneficiaryRepository beneficiaryRepository,
            WalletRepository walletRepository,
            UserRepository userRepository,
            UserProfileRepository userProfileRepository) {
        this.beneficiaryRepository = beneficiaryRepository;
        this.walletRepository = walletRepository;
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
    }

    @Transactional(readOnly = true)
    public List<BeneficiaryDto> listBeneficiaries(UUID userId) {
        return beneficiaryRepository.findByUserIdOrderByIsFavoriteDescNicknameAsc(userId).stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional
    public BeneficiaryDto addBeneficiary(UUID userId, CreateBeneficiaryRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        String walletNumber = request.getWalletNumber().trim();

        // Check if destination wallet exists
        Wallet targetWallet = walletRepository.findByWalletNumber(walletNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Target wallet not found with number: " + walletNumber));

        // User cannot add their own wallet as beneficiary
        if (targetWallet.getUser().getId().equals(userId)) {
            throw new BusinessException("Cannot add your own wallet as a beneficiary.");
        }

        // Check duplicate
        if (beneficiaryRepository.findByUserIdAndWalletNumber(userId, walletNumber).isPresent()) {
            throw new BusinessException("Beneficiary with wallet " + walletNumber + " is already saved.");
        }

        String recipientName = targetWallet.getUser().getFirstName() + " " + targetWallet.getUser().getLastName();
        String country = userProfileRepository.findById(targetWallet.getUser().getId())
                .map(UserProfile::getCountry)
                .orElse("IND");

        Beneficiary beneficiary = new Beneficiary(
                user,
                request.getNickname().trim(),
                walletNumber,
                recipientName,
                targetWallet.getCurrency(),
                country,
                request.isFavorite()
        );

        Beneficiary saved = beneficiaryRepository.save(beneficiary);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteBeneficiary(UUID userId, UUID beneficiaryId) {
        Beneficiary b = beneficiaryRepository.findByIdAndUserId(beneficiaryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found: " + beneficiaryId));
        beneficiaryRepository.delete(b);
    }

    @Transactional
    public BeneficiaryDto toggleFavorite(UUID userId, UUID beneficiaryId) {
        Beneficiary b = beneficiaryRepository.findByIdAndUserId(beneficiaryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found: " + beneficiaryId));
        b.setFavorite(!b.isFavorite());
        return mapToDto(beneficiaryRepository.save(b));
    }

    private BeneficiaryDto mapToDto(Beneficiary b) {
        return new BeneficiaryDto(
                b.getId(),
                b.getNickname(),
                b.getWalletNumber(),
                b.getRecipientName(),
                b.getCurrency(),
                b.getCountry(),
                b.isFavorite(),
                b.getCreatedAt()
        );
    }
}
