package org.example.dto.crypto;

import java.util.List;

public record CryptoMarketSnapshot(List<CryptoResponse> cryptos, boolean live) {
}
