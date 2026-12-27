import CurrencyIcon from '../components/CurrencyIcon';
import React from 'react';
import {
  Box,
  Card,
  CardContent,
  IconButton,
  MenuItem,
  Select,
  Typography,
  type SelectChangeEvent,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import { CRYPTOS, type CryptoPrice } from './market';

interface FavoriteCoinsProps {
  favorites: string[];
  prices: Record<string, CryptoPrice>;
  editing: boolean;
  onToggleEdit: () => void;
  onRemove: (symbol: string) => void;
  onAdd: (symbol: string) => void;
}

const FavoriteCoins: React.FC<FavoriteCoinsProps> = ({
  favorites,
  prices,
  editing,
  onToggleEdit,
  onRemove,
  onAdd,
}) => {
  const favoriteCryptos = favorites.map((symbol) => prices[symbol]).filter(Boolean);
  const availableToAdd = CRYPTOS.filter((crypto) => !favorites.includes(crypto.symbol));

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.2rem' }}>
          Favorite Coins
        </Typography>
        <IconButton
          onClick={onToggleEdit}
          sx={{
            background: editing ? 'rgba(233,30,140,0.2)' : 'rgba(255,255,255,0.06)',
            color: editing ? '#e91e8c' : 'rgba(255,255,255,0.7)',
            '&:hover': { background: editing ? 'rgba(233,30,140,0.3)' : 'rgba(255,255,255,0.1)' },
          }}
        >
          <EditIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap', flexDirection: { xs: 'column', sm: 'row' } }}>
        {favoriteCryptos.map((crypto, index) => {
          const isPositive = crypto.change24h >= 0;
          return (
            <Card
              key={crypto.symbol}
              sx={{
                flex: { xs: '1 1 100%', sm: '0 1 30%' },
                minWidth: 200,
                maxWidth: 300,
                p: 2.5,
                position: 'relative',
                background: 'rgba(255, 255, 255, 0.04)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.08)',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
                },
                animation: `fadeInUp 0.5s ease-out ${0.1 * (index + 1)}s both`,
              }}
            >
              {editing && (
                <IconButton
                  onClick={(event) => {
                    event.stopPropagation();
                    onRemove(crypto.symbol);
                  }}
                  size="small"
                  sx={{ position: 'absolute', top: 8, right: 8, background: 'rgba(255,0,0,0.2)', color: '#ff5252', '&:hover': { background: 'rgba(255,0,0,0.4)' } }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              )}
              <CardContent sx={{ p: '0 !important' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                  <CurrencyIcon symbol={crypto.symbol} size={34} />
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {isPositive ? (
                      <TrendingUpIcon sx={{ fontSize: 16, color: '#00e676' }} />
                    ) : (
                      <TrendingDownIcon sx={{ fontSize: 16, color: '#ff5252' }} />
                    )}
                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: isPositive ? '#00e676' : '#ff5252' }}>
                      {isPositive ? '+' : ''}{crypto.change24h.toFixed(1)}%
                    </Typography>
                  </Box>
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: '1rem', mb: 0.3 }}>{crypto.name}</Typography>
                <Typography sx={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', mb: 1 }}>1 {crypto.symbol}</Typography>
                <Typography sx={{ fontWeight: 800, fontSize: '1.3rem' }}>
                  ${crypto.price.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </Typography>
              </CardContent>
            </Card>
          );
        })}

        {editing && favorites.length < 3 && availableToAdd.length > 0 && (
          <Card
            sx={{
              flex: { xs: '1 1 100%', sm: '0 1 30%' },
              minWidth: 200,
              maxWidth: 300,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              p: 2.5,
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px dashed rgba(255,255,255,0.2)',
            }}
          >
            <Typography variant="body2" sx={{ mb: 2, color: 'rgba(255,255,255,0.5)' }}>Add Coin</Typography>
            <Select
              value=""
              displayEmpty
              onChange={(event: SelectChangeEvent) => onAdd(event.target.value)}
              sx={{ width: '100%', mb: 1, background: 'rgba(255,255,255,0.05)' }}
            >
              <MenuItem value="" disabled>Select Coin</MenuItem>
              {availableToAdd.map((crypto) => (
                <MenuItem key={crypto.symbol} value={crypto.symbol} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CurrencyIcon symbol={crypto.symbol} size={22} /> {crypto.name}
                </MenuItem>
              ))}
            </Select>
          </Card>
        )}
      </Box>
    </>
  );
};

export default FavoriteCoins;
