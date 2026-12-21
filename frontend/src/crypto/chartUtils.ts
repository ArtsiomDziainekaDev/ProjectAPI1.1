export interface CryptoData {
  symbol: string;
  name: string;
  icon: string;
  price: number;
  change24h: number;
  volume24h: number;
  chartColor: string;
}

export interface ChartDataPoint {
  time: string;
  price: number;
}

export const CRYPTO_CONFIG: { symbol: string; name: string; icon: string; chartColor: string }[] = [
  { symbol: 'BTC', name: 'Bitcoin', icon: '₿', chartColor: '#f7931a' },
  { symbol: 'ETH', name: 'Ethereum', icon: 'Ξ', chartColor: '#627eea' },
  { symbol: 'BNB', name: 'BNB', icon: '◆', chartColor: '#f3ba2f' },
  { symbol: 'SOL', name: 'Solana', icon: '◎', chartColor: '#00e5a0' },
  { symbol: 'XRP', name: 'Ripple', icon: '✕', chartColor: '#00aae4' },
  { symbol: 'ADA', name: 'Cardano', icon: '₳', chartColor: '#0033ad' },
  { symbol: 'DOGE', name: 'Dogecoin', icon: 'Ð', chartColor: '#c2a633' },
  { symbol: 'AVAX', name: 'Avalanche', icon: '▲', chartColor: '#e84142' },
  { symbol: 'DOT', name: 'Polkadot', icon: '●', chartColor: '#e6007a' },
  { symbol: 'MATIC', name: 'Polygon', icon: '⬡', chartColor: '#8247e5' },
  { symbol: 'LINK', name: 'Chainlink', icon: '⬢', chartColor: '#375bd2' },
  { symbol: 'UNI', name: 'Uniswap', icon: '🦄', chartColor: '#ff007a' },
  { symbol: 'LTC', name: 'Litecoin', icon: 'Ł', chartColor: '#bfbbbb' },
  { symbol: 'ATOM', name: 'Cosmos', icon: '⚛', chartColor: '#6f7390' },
  { symbol: 'FIL', name: 'Filecoin', icon: '⨎', chartColor: '#42c1ca' },
];

export const TIME_FILTERS = ['1H', '24H', '7D', '1M', '1Y'] as const;
export type TimeFilter = typeof TIME_FILTERS[number];

export function getKlineInterval(filter: TimeFilter): { interval: string; limit: number } {
  switch (filter) {
    case '1H': return { interval: '1m', limit: 60 };
    case '24H': return { interval: '1h', limit: 24 };
    case '7D': return { interval: '4h', limit: 42 };
    case '1M': return { interval: '1d', limit: 30 };
    case '1Y': return { interval: '1w', limit: 52 };
  }
}

export function formatTimeLabel(timestamp: number, filter: TimeFilter): string {
  const date = new Date(timestamp);
  switch (filter) {
    case '1H':
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    case '24H':
      return `${date.getHours().toString().padStart(2, '0')}:00`;
    case '7D':
    case '1M':
      return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`;
    case '1Y':
      return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getMonth()];
  }
}

export function formatPrice(price: number): string {
  if (price >= 1000) return `$${price.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  if (price >= 1) return `$${price.toFixed(2)}`;
  return `$${price.toFixed(4)}`;
}

export function formatVolume(volume: number): string {
  if (volume >= 1e9) return `$${(volume / 1e9).toFixed(1)}B`;
  if (volume >= 1e6) return `$${(volume / 1e6).toFixed(0)}M`;
  return `$${volume.toLocaleString()}`;
}
