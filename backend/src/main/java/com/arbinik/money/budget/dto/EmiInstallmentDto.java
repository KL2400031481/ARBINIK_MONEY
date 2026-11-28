package com.arbinik.money.budget.dto;

import java.time.LocalDate;
import java.util.UUID;

public class EmiInstallmentDto {
    private UUID id;
    private UUID emiAccountId;
    private int installmentNumber;
    private Long amount;
    private LocalDate dueDate;
    private LocalDate paidDate;
    private String status;
    private UUID transactionId;
    private String notes;

    public EmiInstallmentDto() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getEmiAccountId() { return emiAccountId; }
    public void setEmiAccountId(UUID emiAccountId) { this.emiAccountId = emiAccountId; }
    public int getInstallmentNumber() { return installmentNumber; }
    public void setInstallmentNumber(int installmentNumber) { this.installmentNumber = installmentNumber; }
    public Long getAmount() { return amount; }
    public void setAmount(Long amount) { this.amount = amount; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public LocalDate getPaidDate() { return paidDate; }
    public void setPaidDate(LocalDate paidDate) { this.paidDate = paidDate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public UUID getTransactionId() { return transactionId; }
    public void setTransactionId(UUID transactionId) { this.transactionId = transactionId; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
