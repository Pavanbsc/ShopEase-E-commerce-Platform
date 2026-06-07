package com.shopease.order.dto;

import com.shopease.order.model.ReturnStatus;

public class UpdateReturnStatusRequest {
    private ReturnStatus returnStatus;
    private String note;

    public ReturnStatus getReturnStatus() {
        return returnStatus;
    }

    public void setReturnStatus(ReturnStatus returnStatus) {
        this.returnStatus = returnStatus;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}