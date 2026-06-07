package com.shopease.order.controller;

import com.shopease.order.dto.OrderRequest;
import com.shopease.order.dto.UpdateStatusRequest;
import com.shopease.order.dto.CancelOrderRequest;
import com.shopease.order.dto.ReturnOrderRequest;
import com.shopease.order.dto.UpdateReturnStatusRequest;
import com.shopease.order.model.Order;
import com.shopease.order.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"}, allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<Order> createOrder(@RequestBody OrderRequest request) {
        Order created = orderService.createOrder(request);
        return ResponseEntity.created(URI.create("/api/orders/" + created.getId())).body(created);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Order>> getUserOrders(@PathVariable Long userId) {
        return ResponseEntity.ok(orderService.getOrdersForUser(userId));
    }

    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrder(@PathVariable Long orderId) {
        return orderService.findById(orderId).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/{orderId}/status")
    public ResponseEntity<Order> updateStatus(@PathVariable Long orderId, @RequestBody UpdateStatusRequest req) {
        if (req == null || req.getStatus() == null) {
            return ResponseEntity.badRequest().build();
        }
        try {
            Order updated = orderService.updateOrderStatus(orderId, req.getStatus());
            return ResponseEntity.ok(updated);
        } catch (ResponseStatusException exception) {
            return ResponseEntity.status(exception.getStatusCode()).body(null);
        }
    }

    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable Long orderId, @RequestBody CancelOrderRequest req) {
        try {
            String reason = req == null ? null : req.getReason();
            Order updated = orderService.cancelOrder(orderId, reason);
            return ResponseEntity.ok(updated);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{orderId}/return")
    public ResponseEntity<?> requestReturn(@PathVariable Long orderId, @RequestBody ReturnOrderRequest req) {
        try {
            String reason = req == null ? null : req.getReason();
            Order updated = orderService.requestReturn(orderId, reason);
            return ResponseEntity.ok(updated);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{orderId}/return/status")
    public ResponseEntity<?> updateReturnStatus(@PathVariable Long orderId, @RequestBody UpdateReturnStatusRequest req) {
        if (req == null || req.getReturnStatus() == null) {
            return ResponseEntity.badRequest().body("Return status is required");
        }

        try {
            Order updated = orderService.updateReturnStatus(orderId, req.getReturnStatus(), req.getNote());
            return ResponseEntity.ok(updated);
        } catch (ResponseStatusException exception) {
            return ResponseEntity.status(exception.getStatusCode()).body(null);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
