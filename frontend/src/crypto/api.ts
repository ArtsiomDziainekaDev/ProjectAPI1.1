import axiosInstance from '../api/axios';
import { CRYPTO_CONFIG, type CryptoData } from './chartUtils';

export interface CryptoQuote {
  id: string;
  symbol: string;
  name: string;
  marketPrice: number;
  sellPrice: number;
  priceChangePercent24h: number;
  volume24h: number;
}

export interface KlinePoint {
  timestamp: number;
  close: number;
}

export async function fetchCryptoQuotes(): Promise<CryptoQuote[]> {
  const { data } = await axiosInstance.get<CryptoQuote[]>('/api/crypto');
  return Array.isArray(data) ? data : [];
}

export async function fetchCryptoMarket(): Promise<CryptoData[]> {
  const quotes = await fetchCryptoQuotes();
  return CRYPTO_CONFIG.map((config) => {
    const quote = quotes.find((item) => item.symbol === config.symbol);
    return {
      ...config,
      price: quote?.marketPrice ?? 0,
      change24h: quote?.priceChangePercent24h ?? 0,
      volume24h: quote?.volume24h ?? 0,
    };
  }).filter((crypto) => crypto.price > 0);
}

export async function fetchKlines(symbol: string, interval: string, limit: number): Promise<KlinePoint[]> {
  const { data } = await axiosInstance.get<KlinePoint[]>(
    `/api/crypto/${symbol}/klines?interval=${encodeURIComponent(interval)}&limit=${limit}`
  );
  return Array.isArray(data) ? data : [];
}
