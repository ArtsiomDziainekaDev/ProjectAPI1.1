import CurrencyIcon from '../components/CurrencyIcon';
import React from 'react';
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { formatPrice, formatVolume, type ChartDataPoint, type CryptoData } from './chartUtils';

interface CryptoTableProps {
  cryptos: CryptoData[];
  selectedIndex: number;
  miniChartsData: Record<string, ChartDataPoint[]>;
  compact: boolean;
  onSelect: (index: number) => void;
}

const CryptoTable: React.FC<CryptoTableProps> = ({
  cryptos,
  selectedIndex,
  miniChartsData,
  compact,
  onSelect,
}) => (
  <Card sx={{
    background: 'rgba(255, 255, 255, 0.04)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.06)',
    overflow: 'hidden',
  }}>
    <Box sx={{ p: 2.5, pb: 1.5 }}>
      <Typography sx={{ fontWeight: 700, fontSize: '1.05rem' }}>All Cryptocurrencies</Typography>
      <Typography sx={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)' }}>
        {cryptos.length} coins · Click to view chart
      </Typography>
    </Box>

    <TableContainer sx={{ maxHeight: compact ? 400 : 520 }}>
      <Table stickyHeader size="small" sx={{
        '& .MuiTableCell-stickyHeader': {
          background: 'rgba(26, 5, 51, 0.95)',
          backdropFilter: 'blur(20px)',
        },
      }}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: 50 }}>#</TableCell>
            <TableCell>Coin</TableCell>
            <TableCell align="right">Price</TableCell>
            <TableCell align="right" sx={{ display: { xs: 'none', sm: 'table-cell' } }}>24h %</TableCell>
            <TableCell align="right" sx={{ display: { xs: 'none', md: 'table-cell' } }}>Volume</TableCell>
            <TableCell align="center" sx={{ width: 100, display: { xs: 'none', sm: 'table-cell' } }}>24h Chart</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {cryptos.map((crypto, index) => {
            const positive = crypto.change24h >= 0;
            const miniData = miniChartsData[crypto.symbol] || [];
            const isSelected = index === selectedIndex;

            return (
              <TableRow
                key={crypto.symbol}
                onClick={() => onSelect(index)}
                sx={{
                  cursor: 'pointer',
                  background: isSelected ? 'rgba(233, 30, 140, 0.08)' : 'transparent',
                  borderLeft: isSelected ? '3px solid #e91e8c' : '3px solid transparent',
                  '&:hover': {
                    background: isSelected ? 'rgba(233, 30, 140, 0.12)' : 'rgba(255,255,255,0.04)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <TableCell sx={{ color: 'rgba(255,255,255,0.35)', fontWeight: 500, fontSize: '0.82rem' }}>
                  {index + 1}
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                    <Box sx={{
                      width: 32, height: 32, borderRadius: '50%',
                      background: `${crypto.chartColor}20`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.9rem', border: `1px solid ${crypto.chartColor}35`,
                      flexShrink: 0,
                    }}>
                      <CurrencyIcon symbol={crypto.symbol} size={28} />
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 600, fontSize: '0.88rem', lineHeight: 1.2 }}>{crypto.name}</Typography>
                      <Typography sx={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)' }}>{crypto.symbol}</Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>
                  {formatPrice(crypto.price)}
                </TableCell>
                <TableCell align="right" sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3 }}>
                    {positive ? (
                      <TrendingUpIcon sx={{ fontSize: 14, color: '#00e676' }} />
                    ) : (
                      <TrendingDownIcon sx={{ fontSize: 14, color: '#ff5252' }} />
                    )}
                    <Typography sx={{ fontSize: '0.82rem', fontWeight: 600, color: positive ? '#00e676' : '#ff5252' }}>
                      {positive ? '+' : ''}{crypto.change24h.toFixed(2)}%
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell align="right" sx={{ display: { xs: 'none', md: 'table-cell' }, color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem' }}>
                  {formatVolume(crypto.volume24h)}
                </TableCell>
                <TableCell align="center" sx={{ display: { xs: 'none', sm: 'table-cell' }, p: 0.5 }}>
                  {miniData.length > 0 ? (
                    <Box sx={{ width: 80, height: 32, mx: 'auto' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={miniData}>
                          <Line type="monotone" dataKey="price" stroke={positive ? '#00e676' : '#ff5252'} strokeWidth={1.5} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </Box>
                  ) : (
                    <Typography sx={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.2)' }}>—</Typography>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  </Card>
);

export default CryptoTable;
