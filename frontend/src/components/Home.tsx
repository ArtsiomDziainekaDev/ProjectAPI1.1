import CurrencyIcon from './CurrencyIcon';
import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Select,
  MenuItem,
  TextField,
  IconButton,
  Card,
  CardContent,
  CircularProgress,
  Button,
  type SelectChangeEvent,
} from '@mui/material';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import CalculateIcon from '@mui/icons-material/Calculate';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import axiosInstance from '../api/axios';
import FavoriteCoins from '../home/FavoriteCoins';
import { handleApiError } from '../utils/errorHandler';
import {
  ALL_CURRENCIES,
  convertAmount,
  exchangeRate,
  fetchHomePrices,
  type CryptoPrice,
} from '../home/market';

const Home: React.FC = () => {
  const [fromCurrency, setFromCurrency] = useState('BTC');
  const [toCurrency, setToCurrency] = useState('ETH');
  const [fromAmount, setFromAmount] = useState('1');
  const [prices, setPrices] = useState<Record<string, CryptoPrice>>({});
  const [loading, setLoading] = useState(true);
  const [isOrdering, setIsOrdering] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);
  const [isEditingFavs, setIsEditingFavs] = useState(false);

  useEffect(() => {
    const loadPrices = async () => {
      try {
        setPrices(await fetchHomePrices());
        setPriceError(null);
      } catch {
        setPriceError('Could not load live prices. Try again later.');
        setPrices({});
      } finally {
        setLoading(false);
      }
    };

    const loadFavorites = async () => {
      try {
        const { data } = await axiosInstance.get('/api/crypto/favorites');
        if (Array.isArray(data)) setFavorites(data);
      } catch (err) {
        setFavoriteError(handleApiError(err));
      }
    };

    loadPrices();
    loadFavorites();
    const interval = setInterval(loadPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  const convertedAmount = convertAmount(prices, fromCurrency, toCurrency, fromAmount);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const handlePlaceOrder = async () => {
    setIsOrdering(true);
    try {
      await axiosInstance.post('/api/orders', {
        currencyCode: toCurrency,
        amount: parseFloat(convertedAmount),
      });
      alert('Order placed successfully!');
    } catch (err) {
      alert(handleApiError(err));
    } finally {
      setIsOrdering(false);
    }
  };

  const handleRemoveFavorite = async (symbol: string) => {
    try {
      await axiosInstance.delete(`/api/crypto/favorites/${symbol}`);
      setFavorites((prev) => prev.filter((favorite) => favorite !== symbol));
    } catch (err) {
      setFavoriteError(handleApiError(err));
    }
  };

  const handleAddFavorite = async (symbol: string) => {
    if (favorites.length >= 3) {
      alert('Maximum 3 favorite coins allowed.');
      return;
    }
    try {
      await axiosInstance.post(`/api/crypto/favorites/${symbol}`);
      setFavorites((prev) => [...prev, symbol]);
    } catch (err) {
      setFavoriteError(handleApiError(err));
    }
  };

  return (
    <Box sx={{ animation: 'fadeInUp 0.5s ease-out' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            background: 'rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CalculateIcon sx={{ color: 'rgba(255,255,255,0.7)', fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: '1.5rem', md: '1.8rem' } }}>
            Crypto Calculator
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
            Real-time cryptocurrency converter
          </Typography>
        </Box>
      </Box>

      <Card
        sx={{
          mb: 3,
          p: { xs: 2, md: 3 },
          background: 'rgba(255, 255, 255, 0.04)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <CardContent sx={{ p: { xs: 1, md: 2 } }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress sx={{ color: '#e91e8c' }} />
            </Box>
          ) : priceError ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <Typography sx={{ color: '#ff5252', fontWeight: 600 }}>{priceError}</Typography>
            </Box>
          ) : (
            <>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)', mb: 1.5, fontWeight: 500 }}>
                From
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mb: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Select
                  value={fromCurrency}
                  onChange={(event: SelectChangeEvent) => setFromCurrency(event.target.value)}
                  sx={{
                    flex: { sm: 1 },
                    background: 'rgba(255,255,255,0.06)',
                    borderRadius: 2.5,
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.12)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.25)' },
                  }}
                >
                  {ALL_CURRENCIES.map((currency) => (
                    <MenuItem key={currency.symbol} value={currency.symbol} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CurrencyIcon symbol={currency.symbol} size={22} /> {currency.name} ({currency.symbol})
                    </MenuItem>
                  ))}
                </Select>
                <TextField
                  value={fromAmount}
                  onChange={(event) => setFromAmount(event.target.value)}
                  type="number"
                  sx={{
                    flex: { sm: 1 },
                    '& .MuiOutlinedInput-root': {
                      background: 'rgba(255,255,255,0.06)',
                      borderRadius: 2.5,
                      fontSize: '1.2rem',
                      fontWeight: 600,
                    },
                  }}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
                <IconButton
                  onClick={handleSwap}
                  sx={{
                    width: 44,
                    height: 44,
                    background: 'linear-gradient(135deg, #e91e8c, #ff6ec7)',
                    color: '#fff',
                    boxShadow: '0 4px 15px rgba(233, 30, 140, 0.4)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #d81880, #f060b8)',
                      transform: 'rotate(180deg)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  <SwapVertIcon />
                </IconButton>
              </Box>

              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)', mb: 1.5, fontWeight: 500 }}>
                To
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mb: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Select
                  value={toCurrency}
                  onChange={(event: SelectChangeEvent) => setToCurrency(event.target.value)}
                  sx={{
                    flex: { sm: 1 },
                    background: 'rgba(255,255,255,0.06)',
                    borderRadius: 2.5,
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.12)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.25)' },
                  }}
                >
                  {ALL_CURRENCIES.map((currency) => (
                    <MenuItem key={currency.symbol} value={currency.symbol} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CurrencyIcon symbol={currency.symbol} size={22} /> {currency.name} ({currency.symbol})
                    </MenuItem>
                  ))}
                </Select>
                <TextField
                  value={convertedAmount}
                  InputProps={{ readOnly: true }}
                  sx={{
                    flex: { sm: 1 },
                    '& .MuiOutlinedInput-root': {
                      background: 'linear-gradient(135deg, rgba(233,30,140,0.1), rgba(124,77,255,0.1))',
                      borderRadius: 2.5,
                      fontSize: '1.2rem',
                      fontWeight: 600,
                    },
                  }}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1, mb: 2 }}>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                  Exchange Rate
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
                  1 {fromCurrency} = {exchangeRate(prices, fromCurrency, toCurrency)} {toCurrency}
                </Typography>
              </Box>

              <Button
                variant="contained"
                fullWidth
                disabled={isOrdering}
                onClick={handlePlaceOrder}
                startIcon={isOrdering ? <CircularProgress size={20} color="inherit" /> : <ShoppingCartIcon />}
                sx={{
                  background: '#00e676',
                  color: '#000',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  '&:hover': { background: '#00c853' },
                }}
              >
                Place Order
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {favoriteError && (
        <Typography sx={{ color: '#ff5252', mb: 2 }}>{favoriteError}</Typography>
      )}

      <FavoriteCoins
        favorites={favorites}
        prices={prices}
        editing={isEditingFavs}
        onToggleEdit={() => setIsEditingFavs((editing) => !editing)}
        onRemove={handleRemoveFavorite}
        onAdd={handleAddFavorite}
      />
    </Box>
  );
};

export default Home;
