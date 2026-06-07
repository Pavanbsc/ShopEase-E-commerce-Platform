package com.shopease.order.model;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    private String name;
    private String phone;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String postalCode;
    private String country;

    private Long totalAmountPaise;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    private CodPaymentStatus codPaymentStatus = CodPaymentStatus.PENDING;

    @Enumerated(EnumType.STRING)
    private OrderStatus status = OrderStatus.PLACED;

    @Enumerated(EnumType.STRING)
    private ReturnStatus returnStatus = ReturnStatus.NOT_REQUESTED;

    private OffsetDateTime createdAt = OffsetDateTime.now();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    private String cancellationReason;

    private OffsetDateTime cancelledAt;

    private String returnReason;

    private String returnTrackingNumber;

    private OffsetDateTime returnRequestedAt;

    private OffsetDateTime returnUpdatedAt;

    private OffsetDateTime returnCompletedAt;

    private OffsetDateTime walletDebitedAt;

    private OffsetDateTime walletRefundedAt;

    public void addItem(OrderItem item) {
        item.setOrder(this);
        this.items.add(item);
    }

    // getters and setters

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAddressLine1() { return addressLine1; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
    public String getAddressLine2() { return addressLine2; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getPostalCode() { return postalCode; }
    public void setPostalCode(String postalCode) { this.postalCode = postalCode; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public Long getTotalAmountPaise() { return totalAmountPaise; }
    public void setTotalAmountPaise(Long totalAmountPaise) { this.totalAmountPaise = totalAmountPaise; }
    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }
    public CodPaymentStatus getCodPaymentStatus() { return codPaymentStatus; }
    public void setCodPaymentStatus(CodPaymentStatus codPaymentStatus) { this.codPaymentStatus = codPaymentStatus; }
    public OrderStatus getStatus() { return status; }
    public void setStatus(OrderStatus status) { this.status = status; }
    public ReturnStatus getReturnStatus() { return returnStatus; }
    public void setReturnStatus(ReturnStatus returnStatus) { this.returnStatus = returnStatus; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
    public List<OrderItem> getItems() { return items; }
    public void setItems(List<OrderItem> items) { this.items = items; }
    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }
    public OffsetDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(OffsetDateTime cancelledAt) { this.cancelledAt = cancelledAt; }
    public String getReturnReason() { return returnReason; }
    public void setReturnReason(String returnReason) { this.returnReason = returnReason; }
    public String getReturnTrackingNumber() { return returnTrackingNumber; }
    public void setReturnTrackingNumber(String returnTrackingNumber) { this.returnTrackingNumber = returnTrackingNumber; }
    public OffsetDateTime getReturnRequestedAt() { return returnRequestedAt; }
    public void setReturnRequestedAt(OffsetDateTime returnRequestedAt) { this.returnRequestedAt = returnRequestedAt; }
    public OffsetDateTime getReturnUpdatedAt() { return returnUpdatedAt; }
    public void setReturnUpdatedAt(OffsetDateTime returnUpdatedAt) { this.returnUpdatedAt = returnUpdatedAt; }
    public OffsetDateTime getReturnCompletedAt() { return returnCompletedAt; }
    public void setReturnCompletedAt(OffsetDateTime returnCompletedAt) { this.returnCompletedAt = returnCompletedAt; }
    public OffsetDateTime getWalletDebitedAt() { return walletDebitedAt; }
    public void setWalletDebitedAt(OffsetDateTime walletDebitedAt) { this.walletDebitedAt = walletDebitedAt; }
    public OffsetDateTime getWalletRefundedAt() { return walletRefundedAt; }
    public void setWalletRefundedAt(OffsetDateTime walletRefundedAt) { this.walletRefundedAt = walletRefundedAt; }
}
