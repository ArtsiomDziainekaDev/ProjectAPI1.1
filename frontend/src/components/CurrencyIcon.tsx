import React from 'react';
import { Box } from '@mui/material';
import { CRYPTO_CONFIG } from '../crypto/chartUtils';
import { FIATS } from '../home/market';

const FIAT_COLORS: Record<string, string> = {
  USD: '#2e7d32',
  EUR: '#1565c0',
  GBP: '#6a1b9a',
  PLN: '#c62828',
};

interface CurrencyIconProps {
  symbol: string;
  size?: number;
}

const CurrencyIcon: React.FC<CurrencyIconProps> = ({ symbol, size = 28 }) => {
  const crypto = CRYPTO_CONFIG.find((item) => item.symbol === symbol);
  const fiat = FIATS.find((item) => item.symbol === symbol);
  const glyph = crypto?.icon ?? fiat?.icon ?? symbol.slice(0, 1);
  const color = crypto?.chartColor ?? FIAT_COLORS[symbol] ?? '#90a4ae';

  return (
    <Box
      component="span"
      aria-hidden
      sx={{
        width: size,
        height: size,
        borderRadius: '50%',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        fontSize: Math.max(12, Math.round(size * 0.48)),
        fontWeight: 700,
        lineHeight: 1,
        color,
        background: `${color}22`,
        border: `1px solid ${color}55`,
      }}
    >
      {glyph}
    </Box>
  );
};

export default CurrencyIcon;
