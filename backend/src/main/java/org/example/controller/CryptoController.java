package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.crypto.CryptoMarketSnapshot;
import org.example.dto.crypto.CryptoPriceResponse;
import org.example.dto.crypto.CryptoResponse;
import org.example.dto.crypto.KlinePoint;
import org.example.service.CryptoPricingService;
import org.example.service.FavoriteCoinService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/crypto")
@RequiredArgsConstructor
public class CryptoController {
    private final CryptoPricingService cryptoPricingService;
    private final FavoriteCoinService favoriteCoinService;

    @GetMapping
    public ResponseEntity<List<CryptoResponse>> getAllCryptos() {
        CryptoMarketSnapshot snapshot = cryptoPricingService.getMarketSnapshot();
        return withDataSource(snapshot.live(), snapshot.cryptos());
    }

    @GetMapping("/{symbol}/price")
    public ResponseEntity<CryptoPriceResponse> getCryptoPrice(@PathVariable String symbol) {
        try {
            CryptoPriceResponse price = cryptoPricingService.getPrice(symbol);
            if (price == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
            }
            return ResponseEntity.ok(price);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(null);
        }
    }

    @GetMapping("/{symbol}/klines")
    public ResponseEntity<List<KlinePoint>> getKlines(
            @PathVariable String symbol,
            @RequestParam(defaultValue = "1h") String interval,
            @RequestParam(defaultValue = "24") int limit
    ) {
        return ResponseEntity.ok(cryptoPricingService.getKlines(symbol, interval, limit));
    }

    @GetMapping("/favorites")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<String>> getFavoriteCoins(Authentication authentication) {
        return ResponseEntity.ok(favoriteCoinService.getSymbols(authentication.getName()));
    }

    @PostMapping("/favorites/{symbol}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> addFavoriteCoin(Authentication authentication, @PathVariable String symbol) {
        if (!favoriteCoinService.add(authentication.getName(), symbol)) {
            return ResponseEntity.badRequest().body("You can only have up to 3 favorite coins.");
        }
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/favorites/{symbol}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> removeFavoriteCoin(Authentication authentication, @PathVariable String symbol) {
        favoriteCoinService.remove(authentication.getName(), symbol);
        return ResponseEntity.ok().build();
    }

    private <T> ResponseEntity<T> withDataSource(boolean live, T body) {
        return ResponseEntity.ok()
                .header("X-Data-Source", live ? "live" : "fallback")
                .body(body);
    }
}
