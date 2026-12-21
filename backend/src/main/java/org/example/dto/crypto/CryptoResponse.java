package org.example.dto.crypto;

public record CryptoResponse(
        String id,
        String symbol,
        String name,
        double marketPrice,
        double sellPrice,
        double priceChangePercent24h,
        double volume24h
) {
}
