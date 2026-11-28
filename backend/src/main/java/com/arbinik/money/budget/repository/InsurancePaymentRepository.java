package com.arbinik.money.budget.repository;

import com.arbinik.money.budget.entity.InsurancePayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface InsurancePaymentRepository extends JpaRepository<InsurancePayment, UUID> {

    List<InsurancePayment> findByPolicyIdOrderByPaymentDateDesc(UUID policyId);
}
