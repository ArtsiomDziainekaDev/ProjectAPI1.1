import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import CurrencyIcon from '../components/CurrencyIcon';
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
          <MaterialCommunityIcons name="pencil" size={16} color={editing ? colors.primary : colors.textMuted} />
        </TouchableOpacity>
      </View>

      <View style={styles.favGrid}>
        {favorites.length === 0 && !editing && (
          <TouchableOpacity style={styles.emptyFavorites} onPress={onToggleEdit} accessibilityRole="button">
            <MaterialCommunityIcons name="plus-circle-outline" size={22} color={colors.primary} />
            <Text style={styles.emptyFavoritesText}>{t('home.addCoin')}</Text>
          </TouchableOpacity>
        )}
        {favorites.map((crypto) => {
          const isPositive = crypto.change24h >= 0;
          return (
            <View key={crypto.symbol} style={styles.favCard}>
              {editing && (
                <TouchableOpacity style={styles.favCloseBtn} onPress={() => onRemove(crypto.symbol)}>
                  <MaterialCommunityIcons name="close" size={14} color={colors.error} />
                </TouchableOpacity>
              )}
              <View style={styles.coinAvatar}>
                <CurrencyIcon symbol={crypto.symbol} size={36} />
              </View>
              <View style={styles.coinDetails}>
                <Text style={styles.priceCardName}>{crypto.name}</Text>
                <Text style={styles.priceCardSymbol}>{crypto.symbol}</Text>
              </View>
              <View style={styles.coinValue}>
                <Text style={styles.priceCardPrice}>
                  ${crypto.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </Text>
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
            </View>
          );
        })}

        {editing && canAdd && availableToAdd.length > 0 && (
          <View style={styles.addFavCard}>
            <Text style={styles.addFavText}>{t('home.addCoin')}</Text>
            {availableToAdd.map((crypto) => (
              <TouchableOpacity key={crypto.symbol} style={styles.addFavItem} onPress={() => onAdd(crypto.symbol)}>
                <MaterialCommunityIcons name="plus" size={16} color={colors.text} />
                <CurrencyIcon symbol={crypto.symbol} size={22} />
                <Text style={styles.addFavItemText}>{crypto.symbol}</Text>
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
  favEditBtnActive: { backgroundColor: colors.surfaceActive },
  favGrid: { gap: 8 },
  emptyFavorites: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 16, borderRadius: 16, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border,
  },
  emptyFavoritesText: { color: colors.primaryDark, fontSize: 15, fontWeight: '600' },
  favCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 16,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
    position: 'relative',
  },
  coinAvatar: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center',
  },
  coinDetails: { flex: 1 },
  coinValue: { alignItems: 'flex-end' },
  favCloseBtn: {
    position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12,
    backgroundColor: colors.errorLight, justifyContent: 'center', alignItems: 'center', zIndex: 1,
  },
  addFavCard: {
    width: '100%', backgroundColor: colors.surfaceLight, borderRadius: 16,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center',
  },
  addFavText: { fontSize: 13, color: colors.textMuted, marginBottom: 8 },
  addFavItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8, marginBottom: 4, width: '100%',
  },
  addFavItemText: { color: colors.text, fontSize: 13, marginLeft: 4 },
  priceCardIcon: { fontSize: 23, color: colors.primaryDark, fontWeight: '700' },
  priceCardChange: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  priceCardChangeText: { fontSize: 13, fontWeight: '600' },
  priceCardName: { fontSize: 16, fontWeight: '700', color: colors.text },
  priceCardSymbol: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  priceCardPrice: { fontSize: 16, fontWeight: '700', color: colors.text },
});
