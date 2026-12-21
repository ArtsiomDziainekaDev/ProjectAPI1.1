import axiosInstance from '../api/axios';
import { fetchCryptoQuotes } from '../crypto/api';

export interface CryptoPrice {
  symbol: string;
  name: string;
  icon: string;
  price: number;
  change24h: number;
}

export const CRYPTOS = [
  { symbol: 'BTC', name: 'Bitcoin', icon: '₿', type: 'crypto' },
  { symbol: 'ETH', name: 'Ethereum', icon: 'Ξ', type: 'crypto' },
  { symbol: 'SOL', name: 'Solana', icon: '◎', type: 'crypto' },
  { symbol: 'BNB', name: 'Binance Coin', icon: '◆', type: 'crypto' },
  { symbol: 'ADA', name: 'Cardano', icon: '₳', type: 'crypto' },
  { symbol: 'XRP', name: 'Ripple', icon: '✕', type: 'crypto' },
  { symbol: 'DOGE', name: 'Dogecoin', icon: 'Ð', type: 'crypto' },
] as const;

export const FIATS = [
  { symbol: 'USD', name: 'US Dollar', icon: '$', type: 'fiat' },
  { symbol: 'EUR', name: 'Euro', icon: '€', type: 'fiat' },
  { symbol: 'GBP', name: 'British Pound', icon: '£', type: 'fiat' },
  { symbol: 'PLN', name: 'Polish Zloty', icon: 'zł', type: 'fiat' },
] as const;

export const ALL_CURRENCIES = [...CRYPTOS, ...FIATS];

export async function fetchFiatPricesUsd(): Promise<Record<string, CryptoPrice>> {
  const fiatMap: Record<string, CryptoPrice> = {
    USD: { symbol: 'USD', name: 'US Dollar', icon: '$', price: 1, change24h: 0 },
  };

  await Promise.all(
    FIATS.filter((fiat) => fiat.symbol !== 'USD').map(async (fiat) => {
      try {
        const { data } = await axiosInstance.get<number>(
          `/api/currencies/external-rate?base=${fiat.symbol}&target=USD&percent=0`
        );
        if (typeof data === 'number' && data > 0) {
          fiatMap[fiat.symbol] = {
            symbol: fiat.symbol,
            name: fiat.name,
            icon: fiat.icon,
            price: data,
            change24h: 0,
          };
        }
      } catch {
        // Keep the remaining fiat pairs if one rate is unavailable.
      }
    })
  );

  return fiatMap;
}

export async function fetchHomePrices(): Promise<Record<string, CryptoPrice>> {
  const quotes = await fetchCryptoQuotes();
  const priceMap: Record<string, CryptoPrice> = {};

  quotes.forEach((quote) => {
    const cryptoInfo = CRYPTOS.find((crypto) => crypto.symbol === quote.symbol);
    if (!cryptoInfo) return;
    priceMap[quote.symbol] = {
      symbol: quote.symbol,
      name: cryptoInfo.name,
      icon: cryptoInfo.icon,
      price: quote.marketPrice,
      change24h: quote.priceChangePercent24h,
    };
  });

  Object.assign(priceMap, await fetchFiatPricesUsd());
  return priceMap;
}

export function convertAmount(
  prices: Record<string, CryptoPrice>,
  fromCurrency: string,
  toCurrency: string,
  fromAmount: string
): string {
  const from = prices[fromCurrency];
  const to = prices[toCurrency];
  if (!from || !to || !fromAmount) return '0';
  const result = (parseFloat(fromAmount) * from.price) / to.price;
  return result.toFixed(8).replace(/\.?0+$/, '');
}

export function exchangeRate(
  prices: Record<string, CryptoPrice>,
  fromCurrency: string,
  toCurrency: string
): string {
  const from = prices[fromCurrency];
  const to = prices[toCurrency];
  if (!from || !to) return '...';
  return (from.price / to.price).toFixed(6).replace(/\.?0+$/, '');
}
