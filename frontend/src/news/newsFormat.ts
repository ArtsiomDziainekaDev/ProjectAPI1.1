export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  imageUrl: string;
  publishedAt: string;
  tags: string[];
}

const TAG_COLORS: Record<string, string> = {
  Market: '#ffd600',
  BTC: '#f7931a',
  ETH: '#627eea',
  DeFi: '#42a5f5',
  NFT: '#e040fb',
  Regulation: '#4caf50',
  Crypto: '#7c4dff',
};

export function tagColor(tag: string): string {
  return TAG_COLORS[tag] || '#7c4dff';
}

export function tagTextColor(tag: string): string {
  return tag === 'Market' || tag === 'BTC' ? '#000' : '#fff';
}

export function formatTimeAgo(dateString: string): string {
  try {
    const date = new Date(dateString);
    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}
