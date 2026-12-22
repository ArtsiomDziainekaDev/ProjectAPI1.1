import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { OrderDTO } from '../types';
import type { Language, TranslationKey } from '../i18n';
import { orderStatusLabel, orderStatusStyle } from '../orders/orderStatus';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

const LOCALE_BY_LANGUAGE: Record<Language, string> = {
  en: 'en-US',
  pl: 'pl-PL',
  ru: 'ru-RU',
};

export function OrderCard({
  item,
  index,
  language,
  t,
}: {
  item: OrderDTO;
  index: number;
  language: Language;
  t: (key: TranslationKey) => string;
}): React.JSX.Element {
  const { bg, color } = orderStatusStyle(item.status);
  const date = item.createdAt
    ? new Date(item.createdAt).toLocaleDateString(LOCALE_BY_LANGUAGE[language], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 280, delay: Math.min(index * 60, 500), useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 280, delay: Math.min(index * 60, 500), useNativeDriver: true }),
    ]).start();
  }, [opacity, translateY, index]);

  return (
    <Animated.View style={[styles.orderCard, { opacity, transform: [{ translateY }] }]}>
      <View style={styles.orderCardHeader}>
        <View style={styles.headerLeft}>
          <View style={styles.typeIcon}>
            <MaterialCommunityIcons name="cart-outline" size={16} color={colors.primary} />
          </View>
          <View>
            <Text style={styles.orderId}>#ORD-{String(item.id).padStart(3, '0')}</Text>
            <Text style={styles.currencyCode}>{item.currencyCode}</Text>
          </View>
        </View>
        <View style={[styles.badge, { backgroundColor: bg }]}>
          <Text style={[styles.badgeText, { color }]}>{orderStatusLabel(item.status, t)}</Text>
        </View>
      </View>

      <View style={styles.rows}>
        <View style={styles.row}>
          <Text style={styles.label}>{t('common.amount')}</Text>
          <Text style={styles.value}>{item.amount}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>{t('common.total')}</Text>
          <Text style={[styles.value, styles.priceValue]}>
            {item.totalPrice != null ? `${item.totalPrice.toFixed(2)} PLN` : '—'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>{t('common.date')}</Text>
          <Text style={styles.dateValue}>{date}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  orderCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  orderCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  typeIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(233,30,140,0.12)',
  },
  orderId: { fontSize: 14, fontWeight: '700', color: colors.text },
  currencyCode: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  rows: { gap: 6, marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 13, color: colors.textMuted },
  value: { fontSize: 13, color: colors.text, fontWeight: '600' },
  priceValue: { fontWeight: '700' },
  dateValue: { fontSize: 13, color: colors.textSecondary },
});
