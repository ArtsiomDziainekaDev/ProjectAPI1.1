package org.example.dto.currency;

public record CurrencyResponse(Long id, String code, String name, double rate, String baseCode) {
}
