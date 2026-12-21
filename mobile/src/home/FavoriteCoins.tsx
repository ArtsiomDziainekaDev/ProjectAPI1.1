import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { getCryptoMeta } from '../services/cryptoService';
import type { TranslationKey } from '../i18n';

export interface FavoriteCurrency {
  symbol: string;
  name: string;
  icon: string;
  price: number;
  change24h: number;
}

interface FavoriteCoinsProps {
  favorites: FavoriteCurrency[];
  availableToAdd: FavoriteCurrency[];
  editing: boolean;
  canAdd: boolean;
  t: (key: TranslationKey) => string;
  onToggleEdit: () => void;
  onRemove: (symbol: string) => void;
  onAdd: (symbol: string) => void;
}

export function FavoriteCoins({
  favorites,
  availableToAdd,
  editing,
  canAdd,
  t,
  onToggleEdit,
  onRemove,
  onAdd,
}: FavoriteCoinsProps): React.JSX.Element {
  return (
    <>
      <View style={styles.favHeader}>
        <Text style={styles.favTitle}>{t('home.favoriteCoins')}</Text>
        <TouchableOpacity
          style={[styles.favEditBtn, editing && styles.favEditBtnActive]}
          onPress={onToggleEdit}
        >
          <MaterialCommunityIcons name="pencil" size={16} color={editing ? '#e91e8c' : colors.textMuted} />
        </TouchableOpacity>
      </View>

      <View style={styles.favGrid}>
        {favorites.map((crypto) => {
          const isPositive = crypto.change24h >= 0;
          return (
            <View key={crypto.symbol} style={styles.favCard}>
              {editing && (
                <TouchableOpacity style={styles.favCloseBtn} onPress={() => onRemove(crypto.symbol)}>
                  <MaterialCommunityIcons name="close" size={14} color="#ff5252" />
                </TouchableOpacity>
              )}
              <View style={styles.priceCardTop}>
                <Text style={styles.priceCardIcon}>{crypto.icon}</Text>
                <View style={styles.priceCardChange}>
                  <MaterialCommunityIcons
                    name={isPositive ? 'trending-up' : 'trending-down'}
                    size={14}
                    color={isPositive ? colors.success : colors.error}
                  />
                  <Text style={[styles.priceCardChangeText, { color: isPositive ? colors.success : colors.error }]}>
                    {isPositive ? '+' : ''}{crypto.change24h.toFixed(1)}%
                  </Text>
                </View>
              </View>
              <Text style={styles.priceCardName}>{crypto.name}</Text>
              <Text style={styles.priceCardSymbol}>1 {crypto.symbol}</Text>
              <Text style={styles.priceCardPrice}>
                ${crypto.price.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </Text>
            </View>
          );
        })}

        {editing && canAdd && availableToAdd.length > 0 && (
          <View style={styles.addFavCard}>
            <Text style={styles.addFavText}>{t('home.addCoin')}</Text>
            {availableToAdd.map((crypto) => (
              <TouchableOpacity key={crypto.symbol} style={styles.addFavItem} onPress={() => onAdd(crypto.symbol)}>
                <MaterialCommunityIcons name="plus" size={16} color={colors.text} />
                <Text style={styles.addFavItemText}>{getCryptoMeta(crypto.symbol).icon} {crypto.symbol}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  favHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  favTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  favEditBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.surfaceLight, justifyContent: 'center', alignItems: 'center',
  },
  favEditBtnActive: { backgroundColor: 'rgba(233,30,140,0.2)' },
  favGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  favCard: {
    width: '45%', backgroundColor: colors.surface, borderRadius: 18,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
    position: 'relative',
  },
  favCloseBtn: {
    position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12,
    backgroundColor: 'rgba(255,0,0,0.1)', justifyContent: 'center', alignItems: 'center', zIndex: 1,
  },
  addFavCard: {
    width: '45%', backgroundColor: colors.surfaceLight, borderRadius: 18,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center',
  },
  addFavText: { fontSize: 13, color: colors.textMuted, marginBottom: 8 },
  addFavItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8, marginBottom: 4, width: '100%',
  },
  addFavItemText: { color: colors.text, fontSize: 12, marginLeft: 4 },
  priceCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  priceCardIcon: { fontSize: 24, color: '#fff' },
  priceCardChange: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  priceCardChangeText: { fontSize: 13, fontWeight: '600' },
  priceCardName: { fontSize: 16, fontWeight: '700', color: colors.text },
  priceCardSymbol: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  priceCardPrice: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 8 },
});
