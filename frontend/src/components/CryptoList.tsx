import CurrencyIcon from './CurrencyIcon';
import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Button,
  ButtonGroup,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import CryptoTable from '../crypto/CryptoTable';
import { fetchCryptoMarket, fetchKlines } from '../crypto/api';
import {
  TIME_FILTERS,
  formatPrice,
  formatTimeLabel,
  getKlineInterval,
  type ChartDataPoint,
  type CryptoData,
  type TimeFilter,
} from '../crypto/chartUtils';
import { handleApiError } from '../utils/errorHandler';

const CryptoList: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [cryptos, setCryptos] = useState<CryptoData[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('24H');
  const [mainChartData, setMainChartData] = useState<ChartDataPoint[]>([]);
  const [miniChartsData, setMiniChartsData] = useState<Record<string, ChartDataPoint[]>>({});
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [chartError, setChartError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        setCryptos(await fetchCryptoMarket());
        setPriceError(null);
      } catch (err) {
        setPriceError(handleApiError(err));
        setCryptos([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (cryptos.length === 0) return;
    const fetchChart = async () => {
      setChartLoading(true);
      try {
        const symbol = cryptos[selectedIndex]?.symbol;
        if (!symbol) return;
        const { interval, limit } = getKlineInterval(timeFilter);
        const data = await fetchKlines(symbol, interval, limit);
        setMainChartData(data.map((item) => ({
          time: formatTimeLabel(item.timestamp, timeFilter),
          price: item.close,
        })));
        setChartError(null);
      } catch (err) {
        setMainChartData([]);
        setChartError(handleApiError(err));
      } finally {
        setChartLoading(false);
      }
    };
    fetchChart();
  }, [cryptos, selectedIndex, timeFilter]);

  useEffect(() => {
    if (cryptos.length === 0) return;
    const fetchMiniCharts = async () => {
      const results: Record<string, ChartDataPoint[]> = {};
      for (const crypto of cryptos) {
        try {
          const data = await fetchKlines(crypto.symbol, '2h', 12);
          results[crypto.symbol] = data.map((item) => ({
            time: '',
            price: item.close,
          }));
        } catch {
          results[crypto.symbol] = [];
        }
      }
      setMiniChartsData(results);
    };
    fetchMiniCharts();
  }, [cryptos]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress sx={{ color: '#e91e8c' }} />
      </Box>
    );
  }

  if (priceError) {
    return (
      <Box sx={{ py: 6, textAlign: 'center' }}>
        <Alert severity="error" sx={{ display: 'inline-flex' }}>{priceError}</Alert>
      </Box>
    );
  }

  const activeCrypto = cryptos[selectedIndex];
  const isPositive = activeCrypto?.change24h >= 0;

  return (
    <Box sx={{ animation: 'fadeInUp 0.5s ease-out' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
        <Box sx={{
          width: 40, height: 40, borderRadius: 2,
          background: 'rgba(255,255,255,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <ShowChartIcon sx={{ color: 'rgba(255,255,255,0.7)', fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: '1.5rem', md: '1.8rem' } }}>
            Crypto Charts
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
            Track real-time cryptocurrency prices
          </Typography>
        </Box>
      </Box>

      {activeCrypto && (
        <Card sx={{
          mb: 3, p: { xs: 2, md: 3 },
          background: 'rgba(255, 255, 255, 0.04)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}>
          <CardContent sx={{ p: { xs: 0, md: 1 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                  <Box sx={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: `${activeCrypto.chartColor}25`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.1rem', border: `1px solid ${activeCrypto.chartColor}40`,
                  }}>
                    <CurrencyIcon symbol={activeCrypto.symbol} size={32} />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 700, fontSize: '1.15rem' }}>{activeCrypto.name}</Typography>
                    <Typography sx={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)' }}>
                      {activeCrypto.symbol}/USDT
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mt: 1 }}>
                  <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.6rem', md: '2rem' } }}>
                    {formatPrice(activeCrypto.price)}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                    {isPositive ? (
                      <TrendingUpIcon sx={{ fontSize: 16, color: '#00e676' }} />
                    ) : (
                      <TrendingDownIcon sx={{ fontSize: 16, color: '#ff5252' }} />
                    )}
                    <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: isPositive ? '#00e676' : '#ff5252' }}>
                      {isPositive ? '+' : ''}{activeCrypto.change24h.toFixed(2)}%
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <ButtonGroup size="small" sx={{
                '& .MuiButton-root': {
                  borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.5)',
                  fontSize: '0.75rem', px: 1.5, py: 0.5, minWidth: 40,
                  '&:hover': { borderColor: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.05)' },
                },
              }}>
                {TIME_FILTERS.map((filter) => (
                  <Button key={filter} onClick={() => setTimeFilter(filter)} sx={{
                    ...(timeFilter === filter && {
                      background: '#00e676 !important', color: '#000 !important',
                      fontWeight: '700 !important', borderColor: '#00e676 !important',
                    }),
                  }}>
                    {filter}
                  </Button>
                ))}
              </ButtonGroup>
            </Box>

            <Box sx={{ height: { xs: 200, md: 300 }, width: '100%' }}>
              {chartLoading ? (
                <Box sx={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                  <CircularProgress size={28} sx={{ color: '#e91e8c' }} />
                </Box>
              ) : chartError ? (
                <Box sx={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="body2" sx={{ color: '#ff5252' }}>{chartError}</Typography>
                </Box>
              ) : mainChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mainChartData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="mainChartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={activeCrypto.chartColor} stopOpacity={0.3} />
                        <stop offset="50%" stopColor="#e91e8c" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#7c4dff" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" axisLine={false} tickLine={false}
                      tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} interval="preserveStartEnd" />
                    <YAxis axisLine={false} tickLine={false}
                      tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} domain={['auto', 'auto']}
                      tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value.toFixed(2)} />
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(0,0,0,0.85)', border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: 10, boxShadow: '0 8px 32px rgba(0,0,0,0.3)', color: '#fff',
                      }}
                      itemStyle={{ color: activeCrypto.chartColor, fontWeight: 700 }}
                      formatter={(value: number) => [`$${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, 'Price']}
                      labelStyle={{ color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}
                    />
                    <Area type="monotone" dataKey="price" stroke={activeCrypto.chartColor}
                      strokeWidth={2.5} fillOpacity={1} fill="url(#mainChartGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.3)' }}>No chart data</Typography>
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>
      )}

      <CryptoTable
        cryptos={cryptos}
        selectedIndex={selectedIndex}
        miniChartsData={miniChartsData}
        compact={isMobile}
        onSelect={setSelectedIndex}
      />
    </Box>
  );
};

export default CryptoList;
