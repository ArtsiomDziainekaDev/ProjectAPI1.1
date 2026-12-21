package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.currency.CurrencyMarketSnapshot;
import org.example.dto.currency.CurrencyResponse;
import org.example.service.CurrencyRateService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/currencies")
@RequiredArgsConstructor
public class CurrencyController {
    private static final Logger logger = LoggerFactory.getLogger(CurrencyController.class);

    private final CurrencyRateService currencyRateService;

    @GetMapping
    public ResponseEntity<List<CurrencyResponse>> getAllCurrencies() {
        CurrencyMarketSnapshot snapshot = currencyRateService.getSupportedCurrencyRates();
        return ResponseEntity.ok()
                .header("X-Data-Source", snapshot.live() ? "live" : "fallback")
                .body(snapshot.currencies());
    }

    @GetMapping("/rate")
    public ResponseEntity<Double> getExternalRate(
            @RequestParam String base,
            @RequestParam String target,
            @RequestParam(defaultValue = "0") double percent
    ) {
        logger.info("Pobieranie kursu zewnętrznego: {} do {} z marżą {}%", base, target, percent);

        try {
            double rate = currencyRateService.getExternalRate(base, target, percent);
            return ResponseEntity.ok().header("X-Data-Source", "live").body(rate);
        } catch (Exception e) {
            double fallbackRate = currencyRateService.getFallbackRate(base, target, percent);
            logger.warn(
                    "Błąd podczas pobierania kursu zewnętrznego, używam kursu lokalnego dla {} -> {}: {}",
                    base,
                    target,
                    e.getMessage()
            );
            return ResponseEntity.ok().header("X-Data-Source", "fallback").body(fallbackRate);
        }
    }

    @GetMapping("/external-rate")
    public ResponseEntity<Double> getExternalRateAlias(
            @RequestParam String base,
            @RequestParam String target,
            @RequestParam(defaultValue = "0") double percent
    ) {
        return getExternalRate(base, target, percent);
    }
}
