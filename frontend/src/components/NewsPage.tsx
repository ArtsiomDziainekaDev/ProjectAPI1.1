import React, { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import PublicIcon from '@mui/icons-material/Public';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import RefreshIcon from '@mui/icons-material/Refresh';
import axiosInstance from '../api/axios';
import { fetchCryptoQuotes } from '../crypto/api';
import { ImportantNewsCard, LatestNewsCard } from '../news/NewsCards';
import type { NewsItem } from '../news/newsFormat';
import { handleApiError } from '../utils/errorHandler';

interface MarketItem {
  label: string;
  value: string;
  change: string;
}

const NewsPage: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [marketData, setMarketData] = useState<MarketItem[]>([]);
  const [marketError, setMarketError] = useState<string | null>(null);

  const fetchNews = async () => {
    try {
      setError(null);
      const response = await axiosInstance.get<NewsItem[]>('/api/news');
      setNews(response.data);
    } catch (err) {
      if (isAxiosError(err) && (err.response?.status === 401 || err.response?.status === 403)) {
        setError('Authentication required to view news.');
      } else {
        setError(handleApiError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchMarketData = async () => {
    try {
      const quotes = await fetchCryptoQuotes();
      const btc = quotes.find((item) => item.symbol === 'BTC');
      const eth = quotes.find((item) => item.symbol === 'ETH');

      if (btc && eth) {
        setMarketData([
          {
            label: 'BTC Price',
            value: `$${btc.marketPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
            change: `${btc.priceChangePercent24h >= 0 ? '+' : ''}${btc.priceChangePercent24h.toFixed(1)}%`,
          },
          {
            label: 'ETH Price',
            value: `$${eth.marketPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
            change: `${eth.priceChangePercent24h >= 0 ? '+' : ''}${eth.priceChangePercent24h.toFixed(1)}%`,
          },
          {
            label: '24h Volume',
            value: `$${(btc.volume24h / 1e9).toFixed(0)}B`,
            change: 'Trading',
          },
        ]);
        setMarketError(null);
      }
    } catch (err) {
      setMarketData([]);
      setMarketError(handleApiError(err));
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await axiosInstance.post('/api/news/refresh');
      setTimeout(async () => {
        await fetchNews();
        setRefreshing(false);
      }, 3000);
    } catch (err) {
      setError(handleApiError(err));
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNews();
    fetchMarketData();
  }, []);

  const importantNews = news.slice(0, 2);
  const latestNews = news.slice(2);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress sx={{ color: '#e91e8c' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ animation: 'fadeInUp 0.5s ease-out' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: '1.5rem', md: '1.8rem' }, mb: 0.5 }}>
            News & Updates
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
            Stay informed with the latest crypto news
          </Typography>
        </Box>
        <Tooltip title="Refresh news (fetches latest from NewsAPI + Gemini summary)">
          <IconButton
            onClick={handleRefresh}
            disabled={refreshing}
            sx={{
              bgcolor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.6)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
            }}
          >
            {refreshing ? <CircularProgress size={20} sx={{ color: '#e91e8c' }} /> : <RefreshIcon />}
          </IconButton>
        </Tooltip>
      </Box>

      {error && (
        <Alert
          severity="warning"
          sx={{
            mb: 3,
            borderRadius: 3,
            bgcolor: 'rgba(255, 214, 0, 0.08)',
            border: '1px solid rgba(255, 214, 0, 0.2)',
            color: '#fff',
            '& .MuiAlert-icon': { color: '#ffd600' },
          }}
        >
          {error}
        </Alert>
      )}

      {news.length === 0 && !error && (
        <Card sx={{
          p: 4, mb: 3, textAlign: 'center',
          background: 'rgba(255, 255, 255, 0.04)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}>
          <Typography sx={{ color: 'rgba(255,255,255,0.5)', mb: 2 }}>
            No news available yet. Click refresh to fetch the latest crypto news.
          </Typography>
          <Button
            variant="contained"
            onClick={handleRefresh}
            disabled={refreshing}
            startIcon={refreshing ? <CircularProgress size={16} sx={{ color: '#fff' }} /> : <RefreshIcon />}
            sx={{
              background: 'linear-gradient(90deg, #e91e8c 0%, #ff6ec7 100%)',
              '&:hover': { background: 'linear-gradient(90deg, #d81880 0%, #f060b8 100%)' },
            }}
          >
            {refreshing ? 'Fetching news...' : 'Fetch Latest News'}
          </Button>
        </Card>
      )}

      {importantNews.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <NotificationsActiveIcon sx={{ color: '#ffd600', fontSize: 20 }} />
            <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Important Updates</Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
            {importantNews.map((item, index) => (
              <ImportantNewsCard key={item.id} item={item} index={index} />
            ))}
          </Box>
        </Box>
      )}

      {latestNews.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <PublicIcon sx={{ color: 'rgba(255,255,255,0.6)', fontSize: 20 }} />
            <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Latest News</Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {latestNews.map((item, index) => (
              <LatestNewsCard key={item.id} item={item} index={index} />
            ))}
          </Box>
        </Box>
      )}

      {marketError && (
        <Alert severity="warning" sx={{ mb: 3 }}>{marketError}</Alert>
      )}

      {marketData.length > 0 && (
        <Card sx={{
          p: 2.5,
          background: 'rgba(255, 255, 255, 0.04)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.06)',
          animation: 'fadeInUp 0.5s ease-out 0.3s both',
        }}>
          <CardContent sx={{ p: '0 !important' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
              <TrendingUpIcon sx={{ color: '#00e676', fontSize: 20 }} />
              <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Market Summary</Typography>
            </Box>
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              gap: 3,
            }}>
              {marketData.map((item) => (
                <Box key={item.label}>
                  <Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', mb: 0.5 }}>{item.label}</Typography>
                  <Typography sx={{ fontWeight: 800, fontSize: '1.3rem', mb: 0.3 }}>{item.value}</Typography>
                  <Typography sx={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: item.change === 'Trading' ? 'rgba(255,255,255,0.5)' : '#00e676',
                  }}>
                    {item.change}
                  </Typography>
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default NewsPage;
