package org.example.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.example.dto.crypto.CryptoInfo;
import org.example.dto.crypto.CryptoMarketSnapshot;
import org.example.dto.crypto.CryptoPriceResponse;
import org.example.dto.crypto.CryptoResponse;
import org.example.dto.crypto.KlinePoint;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CryptoPricingService {
    private static final Logger logger = LoggerFactory.getLogger(CryptoPricingService.class);

    public static final List<CryptoInfo> SUPPORTED_CRYPTOS = List.of(
            new CryptoInfo("bitcoin", "BTC", "Bitcoin"),
            new CryptoInfo("ethereum", "ETH", "Ethereum"),
            new CryptoInfo("binancecoin", "BNB", "Binance Coin"),
            new CryptoInfo("cardano", "ADA", "Cardano"),
            new CryptoInfo("solana", "SOL", "Solana"),
            new CryptoInfo("polkadot", "DOT", "Polkadot"),
            new CryptoInfo("chainlink", "LINK", "Chainlink"),
            new CryptoInfo("litecoin", "LTC", "Litecoin"),
            new CryptoInfo("ripple", "XRP", "Ripple"),
            new CryptoInfo("dogecoin", "DOGE", "Dogecoin"),
            new CryptoInfo("avalanche-2", "AVAX", "Avalanche"),
            new CryptoInfo("matic-network", "MATIC", "Polygon"),
            new CryptoInfo("uniswap", "UNI", "Uniswap"),
            new CryptoInfo("cosmos", "ATOM", "Cosmos"),
            new CryptoInfo("filecoin", "FIL", "Filecoin")
    );

    private static final String BINANCE_TICKERS_URL =
            "https://api.binance.com/api/v3/ticker/24hr?symbols=[\"BTCUSDT\",\"ETHUSDT\",\"BNBUSDT\",\"ADAUSDT\",\"SOLUSDT\",\"DOTUSDT\",\"LINKUSDT\",\"LTCUSDT\",\"XRPUSDT\",\"DOGEUSDT\",\"AVAXUSDT\",\"MATICUSDT\",\"UNIUSDT\",\"ATOMUSDT\",\"FILUSDT\"]";
    private static final Set<String> ALLOWED_KLINE_INTERVALS = Set.of("1m", "1h", "2h", "4h", "1d", "1w");

    @Value("${crypto.sell.discount.percent}")
    private double sellDiscountPercent;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public static boolean isSupportedSymbol(String symbol) {
        if (symbol == null) {
            return false;
        }
        return SUPPORTED_CRYPTOS.stream().anyMatch(crypto -> crypto.symbol().equals(symbol));
    }

    public CryptoMarketSnapshot getMarketSnapshot() {
        try {
            String response = restTemplate.getForObject(BINANCE_TICKERS_URL, String.class);
            JsonNode root = objectMapper.readTree(response);
            if (root == null || !root.isArray()) {
                logger.error("Binance response is not an array");
                return fallbackSnapshot();
            }

            Map<String, JsonNode> tickers = indexTickers(root);
            List<CryptoResponse> cryptos = new ArrayList<>();
            for (CryptoInfo cryptoInfo : SUPPORTED_CRYPTOS) {
                JsonNode ticker = tickers.get(cryptoInfo.symbol() + "USDT");
                cryptos.add(ticker != null ? toCryptoResponse(cryptoInfo, ticker) : fallbackCrypto(cryptoInfo));
            }
            return new CryptoMarketSnapshot(cryptos, true);
        } catch (Exception e) {
            logger.error("Error fetching from Binance: {}", e.getMessage());
            return fallbackSnapshot();
        }
    }

    public CryptoPriceResponse getPrice(String symbol) {
        String normalized = symbol.toUpperCase();
        try {
            String response = restTemplate.getForObject(tickerUrl(normalized), String.class);
            JsonNode root = objectMapper.readTree(response);
            if (root == null || !root.has("lastPrice")) {
                return null;
            }

            double marketPrice = root.get("lastPrice").asDouble();
            double priceChangePercent24h = root.has("priceChangePercent")
                    ? root.get("priceChangePercent").asDouble()
                    : 0.0;
            return new CryptoPriceResponse(
                    normalized,
                    marketPrice,
                    calculateSellPrice(marketPrice),
                    sellDiscountPercent,
                    priceChangePercent24h
            );
        } catch (Exception e) {
            logger.error("Error fetching cryptocurrency price: {}", e.getMessage());
            throw new IllegalStateException("Could not fetch cryptocurrency price", e);
        }
    }

    public double getSellPrice(String symbol) {
        try {
            String response = restTemplate.getForObject(tickerUrl(symbol.toUpperCase()), String.class);
            JsonNode root = objectMapper.readTree(response);
            if (!root.has("lastPrice")) {
                throw new IllegalStateException("Missing lastPrice for " + symbol);
            }
            return calculateSellPrice(root.get("lastPrice").asDouble());
        } catch (Exception e) {
            logger.warn("Using default sell price for {}: {}", symbol, e.getMessage());
            return calculateSellPrice(getDefaultPrice(symbol));
        }
    }

    public List<KlinePoint> getKlines(String symbol, String interval, int limit) {
        String normalized = symbol.toUpperCase();
        if (!isSupportedSymbol(normalized)) {
            throw new IllegalArgumentException("Nieobsługiwany symbol: " + symbol);
        }
        if (!ALLOWED_KLINE_INTERVALS.contains(interval)) {
            throw new IllegalArgumentException("Nieobsługiwany interwał: " + interval);
        }
        int safeLimit = Math.min(Math.max(limit, 1), 100);

        try {
            String url = "https://api.binance.com/api/v3/klines?symbol=" + normalized
                    + "USDT&interval=" + interval + "&limit=" + safeLimit;
            String response = restTemplate.getForObject(url, String.class);
            JsonNode root = objectMapper.readTree(response);
            if (root == null || !root.isArray()) {
                throw new IllegalStateException("Nieprawidłowa odpowiedź świeczek dla " + normalized);
            }

            List<KlinePoint> points = new ArrayList<>();
            for (JsonNode item : root) {
                if (item.isArray() && item.size() >= 5) {
                    points.add(new KlinePoint(item.get(0).asLong(), item.get(4).asDouble()));
                }
            }
            return points;
        } catch (IllegalArgumentException | IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalStateException("Nie udało się pobrać świeczek dla " + normalized, e);
        }
    }

    public double calculateSellPrice(double marketPrice) {
        return marketPrice * (1 - sellDiscountPercent / 100.0);
    }

    public double getDefaultPrice(String symbol) {
        return switch (symbol) {
            case "BTC" -> 43000.0;
            case "ETH" -> 2600.0;
            case "BNB" -> 310.0;
            case "ADA" -> 0.48;
            case "SOL" -> 105.0;
            case "DOT" -> 7.2;
            case "LINK" -> 14.5;
            case "LTC" -> 73.0;
            case "XRP" -> 0.62;
            case "DOGE" -> 0.12;
            case "AVAX" -> 30.0;
            case "MATIC" -> 0.85;
            case "UNI" -> 6.5;
            case "ATOM" -> 8.2;
            case "FIL" -> 5.5;
            default -> 100.0;
        };
    }

    private CryptoMarketSnapshot fallbackSnapshot() {
        logger.warn("Using static cryptocurrency data as fallback");
        List<CryptoResponse> cryptos = SUPPORTED_CRYPTOS.stream()
                .map(this::fallbackCrypto)
                .toList();
        return new CryptoMarketSnapshot(cryptos, false);
    }

    private CryptoResponse fallbackCrypto(CryptoInfo cryptoInfo) {
        double marketPrice = getDefaultPrice(cryptoInfo.symbol());
        return new CryptoResponse(
                cryptoInfo.id(),
                cryptoInfo.symbol(),
                cryptoInfo.name(),
                marketPrice,
                calculateSellPrice(marketPrice),
                0.0,
                0.0
        );
    }

    private CryptoResponse toCryptoResponse(CryptoInfo cryptoInfo, JsonNode ticker) {
        double marketPrice = ticker.path("lastPrice").asDouble();
        double priceChangePercent24h = ticker.path("priceChangePercent").asDouble(0.0);
        double volume24h = ticker.path("quoteVolume").asDouble(0.0);
        return new CryptoResponse(
                cryptoInfo.id(),
                cryptoInfo.symbol(),
                cryptoInfo.name(),
                marketPrice,
                calculateSellPrice(marketPrice),
                priceChangePercent24h,
                volume24h
        );
    }

    private String tickerUrl(String symbol) {
        return "https://api.binance.com/api/v3/ticker/24hr?symbol=" + symbol + "USDT";
    }

    private Map<String, JsonNode> indexTickers(JsonNode root) {
        Map<String, JsonNode> tickers = new HashMap<>();
        for (JsonNode item : root) {
            if (item.has("symbol")) {
                tickers.put(item.get("symbol").asText().toUpperCase(), item);
            }
        }
        return tickers;
    }
}
