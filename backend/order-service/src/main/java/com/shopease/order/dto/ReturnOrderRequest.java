package com.shopease.order.dto;

public class ReturnOrderRequest {
    private String reason;

    public ReturnOrderRequest() {}

    public ReturnOrderRequest(String reason) {
        this.reason = reason;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}