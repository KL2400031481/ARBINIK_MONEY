package com.arbinik.money.auth.dto;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public class UserProfileResponse {

    private UUID id;
    private String email;
    private String firstName;
    private String lastName;
    private String status;
    private String phoneNumber;
    private String addressLine1;
    private String city;
    private String country;
    private String timezone = "Asia/Kolkata";
    private String timeFormat = "12h";
    private String dateFormat = "DD/MM/YYYY";
    private String kycStatus;
    private int riskScore;
    private Set<String> roles;
    private Instant createdAt;

    public UserProfileResponse() {}

    public UserProfileResponse(
            UUID id, String email, String firstName, String lastName, String status,
            String phoneNumber, String addressLine1, String city, String country,
            String kycStatus, int riskScore, Set<String> roles, Instant createdAt) {
        this(id, email, firstName, lastName, status, phoneNumber, addressLine1, city, country,
             "Asia/Kolkata", "12h", "DD/MM/YYYY", kycStatus, riskScore, roles, createdAt);
    }

    public UserProfileResponse(
            UUID id, String email, String firstName, String lastName, String status,
            String phoneNumber, String addressLine1, String city, String country,
            String timezone, String timeFormat, String dateFormat,
            String kycStatus, int riskScore, Set<String> roles, Instant createdAt) {
        this.id = id;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.status = status;
        this.phoneNumber = phoneNumber;
        this.addressLine1 = addressLine1;
        this.city = city;
        this.country = country;
        this.timezone = timezone != null ? timezone : "Asia/Kolkata";
        this.timeFormat = timeFormat != null ? timeFormat : "12h";
        this.dateFormat = dateFormat != null ? dateFormat : "DD/MM/YYYY";
        this.kycStatus = kycStatus;
        this.riskScore = riskScore;
        this.roles = roles;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getAddressLine1() {
        return addressLine1;
    }

    public void setAddressLine1(String addressLine1) {
        this.addressLine1 = addressLine1;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getTimezone() {
        return timezone;
    }

    public void setTimezone(String timezone) {
        this.timezone = timezone;
    }

    public String getTimeFormat() {
        return timeFormat;
    }

    public void setTimeFormat(String timeFormat) {
        this.timeFormat = timeFormat;
    }

    public String getDateFormat() {
        return dateFormat;
    }

    public void setDateFormat(String dateFormat) {
        this.dateFormat = dateFormat;
    }

    public String getKycStatus() {
        return kycStatus;
    }

    public void setKycStatus(String kycStatus) {
        this.kycStatus = kycStatus;
    }

    public int getRiskScore() {
        return riskScore;
    }

    public void setRiskScore(int riskScore) {
        this.riskScore = riskScore;
    }

    public Set<String> getRoles() {
        return roles;
    }

    public void setRoles(Set<String> roles) {
        this.roles = roles;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
