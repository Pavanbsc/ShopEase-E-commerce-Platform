package com.shopease.order.service;

import com.shopease.order.client.ProductClient;
import com.shopease.order.dto.OrderItemRequest;
import com.shopease.order.dto.OrderRequest;
import com.shopease.order.model.CodPaymentStatus;
import com.shopease.order.model.Order;
import com.shopease.order.model.OrderItem;
import com.shopease.order.model.OrderStatus;
import com.shopease.order.model.PaymentMethod;
import com.shopease.order.model.ReturnStatus;
import com.shopease.order.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
public class OrderService {

    private static final Logger logger = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository orderRepository;
    private final WalletClient walletClient;
    private final ProductClient productClient;

    public OrderService(OrderRepository orderRepository, WalletClient walletClient, ProductClient productClient) {
        this.orderRepository = orderRepository;
        this.walletClient = walletClient;
        this.productClient = productClient;
    }

    @Transactional
    public Order createOrder(OrderRequest request) {
        Order order = new Order();
        order.setUserId(request.getUserId());
        order.setName(request.getName());
        order.setPhone(request.getPhone());
        order.setAddressLine1(request.getAddressLine1());
        order.setAddressLine2(request.getAddressLine2());
        order.setCity(request.getCity());
        order.setState(request.getState());
        order.setPostalCode(request.getPostalCode());
        order.setCountry(request.getCountry());
        order.setTotalAmountPaise(request.getTotalAmountPaise());
        PaymentMethod paymentMethod = request.getPaymentMethod() == null ? PaymentMethod.COD : request.getPaymentMethod();
        order.setPaymentMethod(paymentMethod);
        order.setCodPaymentStatus(paymentMethod == PaymentMethod.COD ? CodPaymentStatus.PENDING : CodPaymentStatus.PAID);
        order.setStatus(OrderStatus.PLACED);
        order.setReturnStatus(ReturnStatus.NOT_REQUESTED);

        if (request.getItems() != null) {
            for (OrderItemRequest it : request.getItems()) {
                OrderItem oi = new OrderItem();
                oi.setProductId(it.getProductId());
                oi.setProductName(it.getProductName());
                oi.setImageUrl(it.getImageUrl());
                oi.setPricePaise(it.getPricePaise());
                oi.setQuantity(it.getQuantity());
                order.addItem(oi);
            }
        }

        return orderRepository.save(order);
    }

    @Transactional
    public Order requestReturn(Long orderId, String reason) {
        Order order = orderRepository.findById(orderId).orElseThrow(() -> new IllegalArgumentException("Order not found"));

        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new IllegalStateException("Only delivered orders can be returned");
        }

        if (order.getReturnStatus() != null && order.getReturnStatus() != ReturnStatus.NOT_REQUESTED) {
            throw new IllegalStateException("Return has already been requested");
        }

        order.setReturnStatus(ReturnStatus.REQUESTED);
        order.setReturnReason(reason);
        order.setReturnTrackingNumber(buildReturnTrackingNumber(orderId));
        order.setReturnRequestedAt(OffsetDateTime.now());
        order.setReturnUpdatedAt(OffsetDateTime.now());
        return orderRepository.save(order);
    }

    @Transactional
    public Order updateReturnStatus(Long orderId, ReturnStatus returnStatus, String note) {
        logger.info("===== RETURN STATUS UPDATE START =====");
        logger.info("Updating return status for order {} to {}", orderId, returnStatus);
        Order order = orderRepository.findById(orderId).orElseThrow(() -> new IllegalArgumentException("Order not found"));
        logger.info("Order found: userId={}, status={}, currentReturnStatus={}, walletDebitedAt={}, walletRefundedAt={}", 
            order.getUserId(), order.getStatus(), order.getReturnStatus(), order.getWalletDebitedAt(), order.getWalletRefundedAt());

        if (order.getStatus() != OrderStatus.DELIVERED && order.getReturnStatus() == ReturnStatus.NOT_REQUESTED) {
            throw new IllegalStateException("Return status can only be updated for delivered orders");
        }

        if (returnStatus == null) {
            throw new IllegalArgumentException("Return status is required");
        }

        order.setReturnStatus(returnStatus);
        order.setReturnUpdatedAt(OffsetDateTime.now());
        if (note != null && !note.isBlank()) {
            order.setReturnReason(order.getReturnReason() != null ? order.getReturnReason() : note);
        }
        if (returnStatus == ReturnStatus.RECEIVED || returnStatus == ReturnStatus.REFUNDED) {
            order.setReturnCompletedAt(OffsetDateTime.now());
            logger.info("Return status {} means return is complete", returnStatus);
        }
        
        // Handle wallet refund for REFUNDED returns
        if (returnStatus == ReturnStatus.REFUNDED) {
            logger.info("Return is REFUNDED - checking wallet refund eligibility");
            boolean hasRefundCredit = walletClient.hasCreditTransactionForOrder(order.getUserId(), order.getId());
            logger.info("Conditions: walletDebitedAt!=null={}, walletRefundedAt!=null={}, paymentMethod={}, hasRefundCredit={}", 
                order.getWalletDebitedAt() != null, order.getWalletRefundedAt() != null, order.getPaymentMethod(), hasRefundCredit);

            if (order.getWalletDebitedAt() != null && !hasRefundCredit && order.getPaymentMethod() == PaymentMethod.COD) {
                logger.info("Crediting wallet for userId={}, orderId={}, amount={}", order.getUserId(), orderId, order.getTotalAmountPaise());
                creditWalletBackToUser(order);
                order.setWalletRefundedAt(OffsetDateTime.now());
                logger.info("Wallet refunded successfully for order {}", orderId);
            } else if (hasRefundCredit) {
                logger.info("Wallet refund credit already exists for order {}. Skipping duplicate credit.", orderId);
            } else if (order.getWalletDebitedAt() == null) {
                logger.warn("Cannot refund wallet - order {} was never debited (walletDebitedAt is null)", orderId);
            }
            // Restore product stock on return refund
            logger.info("Order {} return refunded - restoring product stock", orderId);
            restoreProductStock(order);
        }
        
        Order saved = orderRepository.save(order);
        logger.info("Return status updated - order {} SAVED with returnStatus={}, walletRefundedAt={}", orderId, saved.getReturnStatus(), saved.getWalletRefundedAt());
        logger.info("===== RETURN STATUS UPDATE END =====");
        return saved;
    }

    public List<Order> getOrdersForUser(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Optional<Order> findById(Long id) { return orderRepository.findById(id); }

    @Transactional
    public Order updateOrderStatus(Long orderId, OrderStatus status) {
        logger.info("===== ORDER STATUS UPDATE START =====");
        logger.info("Updating order {} to status {}", orderId, status);
        Order order = orderRepository.findById(orderId).orElseThrow(() -> new IllegalArgumentException("Order not found"));
        logger.info("Order found: userId={}, paymentMethod={}, totalAmount={} paise, walletDebitedAt={}", 
            order.getUserId(), order.getPaymentMethod(), order.getTotalAmountPaise(), order.getWalletDebitedAt());
        order.setStatus(status);
        logger.info("Status set to {}, now checking COD wallet debit eligibility (DELIVERED && COD)", status);
        if (status == OrderStatus.DELIVERED && order.getPaymentMethod() != null) {
            logger.info("Order {} delivery - COD check: paymentMethod={}", orderId, order.getPaymentMethod());
            if (order.getPaymentMethod() == PaymentMethod.COD) {
                if (order.getWalletDebitedAt() == null) {
                    logger.info("Debiting wallet for userId={}, orderId={}, amount={}", order.getUserId(), orderId, order.getTotalAmountPaise());
                    debitWalletFromUser(order);
                    order.setWalletDebitedAt(OffsetDateTime.now());
                    logger.info("Wallet debited successfully for order {}", orderId);
                } else {
                    logger.info("Wallet already debited at {} for order {}", order.getWalletDebitedAt(), orderId);
                }
                order.setCodPaymentStatus(CodPaymentStatus.PAID);
            } else {
                logger.warn("Order {} DELIVERED but NOT COD - paymentMethod={}, skipping wallet debit", orderId, order.getPaymentMethod());
            }
            // Decrement product stock on delivery
            logger.info("Order {} delivered - decrementing product stock", orderId);
            decrementProductStock(order);
        } else {
            logger.warn("COD wallet debit conditions NOT MET: status=DELIVERED:{}, paymentMethod!=null:{}, order.paymentMethod={}", 
                status == OrderStatus.DELIVERED, order.getPaymentMethod() != null, order.getPaymentMethod());
        }
        
        // Handle wallet refund for REFUNDED orders
        if ((status == OrderStatus.REFUNDED || status == OrderStatus.RETURNED) && order.getWalletDebitedAt() != null) {
            logger.info("Order {} refund/return - creditback check: walletDebitedAt={}, paymentMethod={}", orderId, order.getWalletDebitedAt(), order.getPaymentMethod());
            if (order.getPaymentMethod() == PaymentMethod.COD && order.getWalletRefundedAt() == null) {
                logger.info("Crediting wallet for userId={}, orderId={}, amount={}", order.getUserId(), orderId, order.getTotalAmountPaise());
                creditWalletBackToUser(order);
                order.setWalletRefundedAt(OffsetDateTime.now());
                logger.info("Wallet refunded successfully for order {}", orderId);
            } else {
                logger.info("Wallet refund skipped - COD check: isCOD={}, isFirstRefund={}", order.getPaymentMethod() == PaymentMethod.COD, order.getWalletRefundedAt() == null);
            }
        }
        Order saved = orderRepository.save(order);
        logger.info("Order {} SAVED - final status={}, walletDebitedAt={}", orderId, saved.getStatus(), saved.getWalletDebitedAt());
        logger.info("===== ORDER STATUS UPDATE END =====");
        return saved;
    }

    @Transactional
    public Order cancelOrder(Long orderId, String reason) {
        Order order = orderRepository.findById(orderId).orElseThrow(() -> new IllegalArgumentException("Order not found"));
        // Prevent cancellation if already shipped/out for delivery/delivered or already cancelled
        if (order.getStatus() == OrderStatus.SHIPPED || order.getStatus() == OrderStatus.OUT_FOR_DELIVERY || order.getStatus() == OrderStatus.DELIVERED || order.getStatus() == OrderStatus.CANCELLED) {
            throw new IllegalStateException("Order cannot be cancelled at this stage");
        }

        order.setStatus(OrderStatus.CANCELLED);
        order.setCancellationReason(reason);
        order.setCancelledAt(OffsetDateTime.now());

        return orderRepository.save(order);
    }

    private String buildReturnTrackingNumber(Long orderId) {
        String stamp = OffsetDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        return "RET-" + orderId + "-" + stamp;
    }

    private void debitWalletFromUser(Order order) {
        long amount = safeAmountPaise(order);
        try {
            logger.debug("Calling wallet API - debit userId={}, amount={} paise", order.getUserId(), amount);
            walletClient.debitWallet(order.getUserId(), amount, "COD delivery settlement", order.getId());
            logger.info("Wallet debit successful for user {} amount {} paise", order.getUserId(), amount);
        } catch (Exception e) {
            logger.error("CRITICAL: Wallet debit FAILED for user {} order {} amount {} paise. Message: {}", 
                order.getUserId(), order.getId(), amount, e.getMessage());
            logger.error("Stack trace:", e);
            // Don't rethrow - allow order to be marked as delivered even if wallet fails
            // This allows manual retry or admin intervention
        }
    }

    private void creditWalletBackToUser(Order order) {
        long amount = safeAmountPaise(order);
        try {
            logger.debug("Calling wallet API - credit userId={}, amount={} paise", order.getUserId(), amount);
            walletClient.creditWallet(order.getUserId(), amount, "Refund processed for returned order", order.getId());
            logger.info("Wallet credit successful for user {} amount {} paise", order.getUserId(), amount);
        } catch (Exception e) {
            logger.error("CRITICAL: Wallet credit FAILED for user {} order {} amount {} paise. Message: {}", 
                order.getUserId(), order.getId(), amount, e.getMessage());
            logger.error("Stack trace:", e);
            // Don't rethrow - allow return to be processed even if wallet fails
            // This allows manual retry or admin intervention
        }
    }

    private void decrementProductStock(Order order) {
        if (order.getItems() == null || order.getItems().isEmpty()) {
            logger.warn("Order {} has no items, skipping stock decrement", order.getId());
            return;
        }

        for (OrderItem item : order.getItems()) {
            try {
                Long productId = item.getProductId();
                Integer currentStock = productClient.getProductStock(productId);
                if (currentStock == null) {
                    logger.warn("Failed to get current stock for productId={}, order={} - skipping decrement", productId, order.getId());
                    continue;
                }

                int quantityToDecrement = item.getQuantity() != null ? item.getQuantity() : 0;
                int newStock = currentStock - quantityToDecrement;
                
                if (newStock < 0) {
                    logger.warn("Stock would go negative for productId={}: currentStock={}, quantity={}, newStock={}. Setting to 0.", 
                        productId, currentStock, quantityToDecrement, newStock);
                    newStock = 0;
                }

                boolean success = productClient.updateProductStock(productId, newStock);
                if (success) {
                    logger.info("Stock decremented for productId={}, order={}: {} → {} (qty={})", 
                        productId, order.getId(), currentStock, newStock, quantityToDecrement);
                } else {
                    logger.warn("Failed to update stock for productId={}, order={}", productId, order.getId());
                }
            } catch (Exception e) {
                logger.warn("Unexpected error decrementing stock for orderId={}, productId={}", order.getId(), item.getProductId(), e);
            }
        }
    }

    private void restoreProductStock(Order order) {
        if (order.getItems() == null || order.getItems().isEmpty()) {
            logger.warn("Order {} has no items, skipping stock restore", order.getId());
            return;
        }

        for (OrderItem item : order.getItems()) {
            try {
                Long productId = item.getProductId();
                Integer currentStock = productClient.getProductStock(productId);
                if (currentStock == null) {
                    logger.warn("Failed to get current stock for productId={}, order={} - skipping restore", productId, order.getId());
                    continue;
                }

                int quantityToRestore = item.getQuantity() != null ? item.getQuantity() : 0;
                int newStock = currentStock + quantityToRestore;

                boolean success = productClient.updateProductStock(productId, newStock);
                if (success) {
                    logger.info("Stock restored for productId={}, order={}: {} → {} (qty={})", 
                        productId, order.getId(), currentStock, newStock, quantityToRestore);
                } else {
                    logger.warn("Failed to update stock for productId={}, order={}", productId, order.getId());
                }
            } catch (Exception e) {
                logger.warn("Unexpected error restoring stock for orderId={}, productId={}", order.getId(), item.getProductId(), e);
            }
        }
    }

    private long safeAmountPaise(Order order) {
        if (order.getTotalAmountPaise() == null || order.getTotalAmountPaise() <= 0) {
            throw new IllegalStateException("Order amount is missing");
        }
        return order.getTotalAmountPaise();
    }
}
