package com.shopease.order.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
public class ProductClient {

    private static final Logger logger = LoggerFactory.getLogger(ProductClient.class);

    private final RestTemplate restTemplate = new RestTemplate();
    private final String productBaseUrl;

    public ProductClient(@Value("${app.product-service.base-url:http://localhost:8083/api/products}") String productBaseUrl) {
        this.productBaseUrl = productBaseUrl;
    }

    /**
     * Update product stock quantity.
     * Non-blocking operation: failures are logged but do not throw exceptions.
     *
     * @param productId the product ID
     * @param newQuantity the new stock quantity
     * @return true if update succeeded, false otherwise
     */
    public boolean updateProductStock(Long productId, Integer newQuantity) {
        if (productId == null || newQuantity == null) {
            logger.warn("Invalid parameters for stock update: productId={}, newQuantity={}", productId, newQuantity);
            return false;
        }

        String url = productBaseUrl + "/" + productId + "/stock";
        Map<String, Integer> payload = new HashMap<>();
        payload.put("stockQuantity", newQuantity);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Integer>> request = new HttpEntity<>(payload, headers);

        try {
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.PUT, request, String.class);
            if (response.getStatusCode().is2xxSuccessful()) {
                logger.info("Successfully updated stock for productId={} to quantity={}", productId, newQuantity);
                return true;
            } else {
                logger.warn("Product service returned non-success status for productId={}: status={}", productId, response.getStatusCode());
                return false;
            }
        } catch (RestClientResponseException exception) {
            logger.warn("Product service returned an error for productId={}: status={}, message={}", 
                productId, exception.getStatusCode(), exception.getResponseBodyAsString());
            return false;
        } catch (RestClientException exception) {
            logger.warn("Failed to update stock for productId={} - Product service unavailable or connection failed", productId, exception);
            return false;
        } catch (Exception exception) {
            logger.warn("Unexpected error while updating stock for productId={}", productId, exception);
            return false;
        }
    }

    /**
     * Fetch current product stock quantity.
     * Non-blocking operation: returns null if fetch fails.
     *
     * @param productId the product ID
     * @return the current stock quantity, or null if fetch failed
     */
    public Integer getProductStock(Long productId) {
        if (productId == null) {
            logger.warn("Invalid productId for stock fetch: productId={}", productId);
            return null;
        }

        String url = productBaseUrl + "/" + productId;

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            if (response != null && response.containsKey("stockQuantity")) {
                Object stockObj = response.get("stockQuantity");
                if (stockObj instanceof Number) {
                    return ((Number) stockObj).intValue();
                }
            }
            logger.warn("Product fetch returned unexpected format for productId={}", productId);
            return null;
        } catch (RestClientResponseException exception) {
            logger.warn("Product service returned an error for productId={}: status={}", 
                productId, exception.getStatusCode());
            return null;
        } catch (RestClientException exception) {
            logger.warn("Failed to fetch product stock for productId={} - Product service unavailable", productId, exception);
            return null;
        } catch (Exception exception) {
            logger.warn("Unexpected error while fetching stock for productId={}", productId, exception);
            return null;
        }
    }
}
