package org.example.dto.crypto;

public record CryptoPriceResponse(
        String symbol,
        double marketPrice,
        double sellPrice,
        double discountPercent,
        double priceChangePercent24h
) {
}
