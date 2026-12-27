import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { getCryptoMeta } from '../services/cryptoService';
import { colors } from '../theme/colors';

const FIAT_META: Record<string, { icon: string; color: string }> = {
  USD: { icon: '$', color: '#08754F' },
  EUR: { icon: '€', color: '#2167AF' },
  GBP: { icon: '£', color: '#5747B5' },
  PLN: { icon: 'zł', color: '#B42335' },
};

interface CurrencyIconProps {
  symbol: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export default function CurrencyIcon({
  symbol,
  size = 32,
  style,
}: CurrencyIconProps): React.JSX.Element {
  const fiat = FIAT_META[symbol];
  const crypto = getCryptoMeta(symbol);
  const glyph = fiat?.icon ?? crypto.icon;
  const accent = fiat?.color ?? crypto.chartColor;

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: `${accent}22`,
          borderColor: `${accent}55`,
        },
        style,
      ]}
    >
      <Text style={[styles.glyph, { fontSize: Math.max(11, Math.round(size * 0.42)), color: accent }]}>
        {glyph}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    backgroundColor: colors.surfaceLight,
  },
  glyph: {
    fontWeight: '700',
    textAlign: 'center',
  },
});
