package com.shopease.order.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class WalletClient {

    private final RestTemplate restTemplate = new RestTemplate();
    private final String authBaseUrl;

    public WalletClient(@Value("${app.auth-service.base-url:http://localhost:8082/api/auth}") String authBaseUrl) {
        this.authBaseUrl = authBaseUrl;
    }

    public void debitWallet(Long userId, long amountPaise, String reason, Long orderId) {
        adjustWallet(userId, amountPaise, "DEBIT", reason, orderId);
    }

    public void creditWallet(Long userId, long amountPaise, String reason, Long orderId) {
        adjustWallet(userId, amountPaise, "CREDIT", reason, orderId);
    }

    public boolean hasCreditTransactionForOrder(Long userId, Long orderId) {
        String url = authBaseUrl + "/users/" + userId + "/wallet/transactions";
        try {
            List<?> transactions = restTemplate.getForObject(url, List.class);
            if (transactions == null || transactions.isEmpty()) {
                return false;
            }

            String targetOrderId = orderId != null ? String.valueOf(orderId) : null;
            for (Object entry : transactions) {
                if (!(entry instanceof Map<?, ?> map)) {
                    continue;
                }
                Object operation = map.get("operation");
                Object referenceId = map.get("referenceId");
                if ("CREDIT".equals(String.valueOf(operation)) && targetOrderId != null && targetOrderId.equals(String.valueOf(referenceId))) {
                    return true;
                }
            }
            return false;
        } catch (RestClientResponseException exception) {
            String message = exception.getResponseBodyAsString();
            if (message == null || message.isBlank()) {
                message = exception.getStatusText();
            }
            throw new ResponseStatusException(exception.getStatusCode(), message, exception);
        } catch (RestClientException exception) {
            throw new ResponseStatusException(org.springframework.http.HttpStatus.BAD_GATEWAY, "Wallet service is unavailable", exception);
        }
    }

    private void adjustWallet(Long userId, long amountPaise, String operation, String reason, Long orderId) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("amountPaise", amountPaise);
        payload.put("operation", operation);
        payload.put("reason", reason);
        payload.put("orderId", orderId);
        payload.put("referenceType", "ORDER");
        payload.put("referenceId", orderId != null ? String.valueOf(orderId) : null);

        String url = authBaseUrl + "/users/" + userId + "/wallet/adjust";
        try {
            ResponseEntity<String> response = restTemplate.postForEntity(url, payload, String.class);
            if (!response.getStatusCode().is2xxSuccessful()) {
                throw new ResponseStatusException(response.getStatusCode(), "Wallet service returned an unexpected response");
            }
        } catch (RestClientResponseException exception) {
            String message = exception.getResponseBodyAsString();
            if (message == null || message.isBlank()) {
                message = exception.getStatusText();
            }
            throw new ResponseStatusException(exception.getStatusCode(), message, exception);
        } catch (RestClientException exception) {
            throw new ResponseStatusException(org.springframework.http.HttpStatus.BAD_GATEWAY, "Wallet service is unavailable", exception);
        }
    }
}