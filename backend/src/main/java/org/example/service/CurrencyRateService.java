package org.example.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.example.dto.currency.CurrencyInfo;
import org.example.dto.currency.CurrencyMarketSnapshot;
import org.example.dto.currency.CurrencyResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class CurrencyRateService {
    private static final Logger logger = LoggerFactory.getLogger(CurrencyRateService.class);

    public static final List<CurrencyInfo> SUPPORTED_CURRENCIES = List.of(
            new CurrencyInfo(1L, "USD", "Dolar amerykański", "PLN"),
            new CurrencyInfo(2L, "EUR", "Euro", "PLN"),
            new CurrencyInfo(3L, "GBP", "Funt brytyjski", "PLN")
    );

    @Value("${currencyfreaks.apikey}")
    private String currencyFreaksApiKey;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public CurrencyMarketSnapshot getSupportedCurrencyRates() {
        try {
            JsonNode rates = fetchUsdRates();
            double usdToPln = rates.has("PLN") ? rates.get("PLN").asDouble() : 3.75;
            List<CurrencyResponse> currencies = new ArrayList<>();

            for (CurrencyInfo currencyInfo : SUPPORTED_CURRENCIES) {
                currencies.add(new CurrencyResponse(
                        currencyInfo.id(),
                        currencyInfo.code(),
                        currencyInfo.name(),
                        rateAgainstPln(currencyInfo.code(), rates, usdToPln),
                        currencyInfo.baseCode()
                ));
            }
            return new CurrencyMarketSnapshot(currencies, true);
        } catch (Exception e) {
            logger.error("Błąd podczas pobierania z CurrencyFreaks: {}", e.getMessage());
            return fallbackCurrencySnapshot();
        }
    }

    public double getExternalRate(String base, String target, double percent) throws Exception {
        if (base.equals(target)) {
            return 1.0 * (1 + percent / 100.0);
        }

        JsonNode rates = fetchUsdRates();
        double result;

        if ("USD".equals(base) && rates.has(target)) {
            result = rates.get(target).asDouble();
        } else if ("USD".equals(target) && rates.has(base)) {
            result = 1.0 / rates.get(base).asDouble();
        } else if (rates.has(base) && rates.has(target)) {
            double usdToBase = rates.get(base).asDouble();
            double usdToTarget = rates.get(target).asDouble();
            result = usdToTarget / usdToBase;
        } else {
            throw new IllegalStateException("Currency pair not found: " + base + " -> " + target);
        }

        result = result * (1 + percent / 100.0);
        logger.debug("Rate {} -> {} with {}% margin: {}", base, target, percent, result);
        return result;
    }

    public double getDefaultRate(String currencyCode) {
        return switch (currencyCode) {
            case "PLN" -> 1.0;
            case "USD" -> 3.75;
            case "EUR" -> 4.05;
            case "GBP" -> 4.75;
            default -> 4.0;
        };
    }

    public double getFallbackRate(String base, String target, double percent) {
        if (base.equals(target)) {
            return 1.0 * (1 + percent / 100.0);
        }

        double baseToPln = getDefaultRate(base);
        double targetToPln = getDefaultRate(target);
        return (baseToPln / targetToPln) * (1 + percent / 100.0);
    }

    private JsonNode fetchUsdRates() throws Exception {
        String url = String.format(
                "https://api.currencyfreaks.com/v2.0/rates/latest?apikey=%s&base=USD",
                currencyFreaksApiKey
        );
        String response = restTemplate.getForObject(Objects.requireNonNull(url), String.class);
        JsonNode node = objectMapper.readTree(Objects.requireNonNull(response));
        if (!node.has("rates")) {
            throw new IllegalStateException("CurrencyFreaks response does not contain rates");
        }
        return node.get("rates");
    }

    private double rateAgainstPln(String code, JsonNode rates, double usdToPln) {
        if ("USD".equals(code)) {
            return usdToPln;
        }
        if (rates.has(code)) {
            return usdToPln / rates.get(code).asDouble();
        }
        return getDefaultRate(code);
    }

    private CurrencyMarketSnapshot fallbackCurrencySnapshot() {
        logger.warn("Używanie statycznych kursów walut jako rezerwy");
        List<CurrencyResponse> currencies = SUPPORTED_CURRENCIES.stream()
                .map(currencyInfo -> new CurrencyResponse(
                        currencyInfo.id(),
                        currencyInfo.code(),
                        currencyInfo.name(),
                        getDefaultRate(currencyInfo.code()),
                        currencyInfo.baseCode()
                ))
                .toList();
        return new CurrencyMarketSnapshot(currencies, false);
    }
}
