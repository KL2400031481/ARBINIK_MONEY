package com.arbinik.money.auth.dto;

import jakarta.validation.constraints.Size;

public class UpdateProfileRequest {

    @Size(max = 30, message = "Phone number must be at most 30 characters")
    private String phoneNumber;

    @Size(max = 200, message = "Address line must be at most 200 characters")
    private String addressLine1;

    @Size(max = 100, message = "City must be at most 100 characters")
    private String city;

    @Size(min = 3, max = 3, message = "Country code must be 3-letter ISO code")
    private String country;

    @Size(max = 64, message = "Timezone must be a valid IANA timezone string")
    private String timezone;

    @Size(max = 10, message = "Time format must be '12h' or '24h'")
    private String timeFormat;

    @Size(max = 20, message = "Date format must be at most 20 characters")
    private String dateFormat;

    public UpdateProfileRequest() {}

    public UpdateProfileRequest(String phoneNumber, String addressLine1, String city, String country) {
        this.phoneNumber = phoneNumber;
        this.addressLine1 = addressLine1;
        this.city = city;
        this.country = country;
    }

    public UpdateProfileRequest(String phoneNumber, String addressLine1, String city, String country, String timezone, String timeFormat, String dateFormat) {
        this.phoneNumber = phoneNumber;
        this.addressLine1 = addressLine1;
        this.city = city;
        this.country = country;
        this.timezone = timezone;
        this.timeFormat = timeFormat;
        this.dateFormat = dateFormat;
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
}
