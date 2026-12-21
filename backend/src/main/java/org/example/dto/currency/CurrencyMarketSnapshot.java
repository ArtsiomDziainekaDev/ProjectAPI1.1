package org.example.dto.currency;

import java.util.List;

public record CurrencyMarketSnapshot(List<CurrencyResponse> currencies, boolean live) {
}
