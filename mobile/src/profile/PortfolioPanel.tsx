import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { OrderDTO } from '../types';
import type { Language, TranslationKey } from '../i18n';
import CurrencyIcon from '../components/CurrencyIcon';
import { orderStatusLabel, orderStatusStyle } from '../orders/orderStatus';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

export interface Holding {
  symbol: string;
  icon: string;
  amount: number;
  value: number;
}

const LOCALE_BY_LANGUAGE: Record<Language, string> = {
  en: 'en-US',
  pl: 'pl-PL',
  ru: 'ru-RU',
};

interface PortfolioPanelProps {
  holdings: Holding[];
  recentOrders: OrderDTO[];
  loading: boolean;
  orderCount: number;
  showPortfolio: boolean;
  showActivity: boolean;
  language: Language;
  t: (key: TranslationKey) => string;
}

export function PortfolioPanel({
  holdings,
  recentOrders,
  loading,
  orderCount,
  showPortfolio,
  showActivity,
  language,
  t,
}: PortfolioPanelProps): React.JSX.Element {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('profile.holdings')}</Text>
      {!showPortfolio ? (
        <EmptyState icon="eye-off-outline" title={t('profile.portfolioHidden')} hint={t('profile.portfolioHiddenHint')} />
      ) : loading && orderCount === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : holdings.length === 0 ? (
        <EmptyState icon="wallet-outline" title={t('profile.noCompletedOrders')} hint={t('profile.placeOrderHint')} />
      ) : (
        <View style={styles.card}>
          {holdings.map((holding, index) => (
            <View key={holding.symbol} style={[styles.row, index < holdings.length - 1 && styles.borderBottom]}>
              <View style={styles.info}>
                <CurrencyIcon symbol={holding.symbol} size={32} style={{ marginRight: 8 }} />
                <View style={styles.details}>
                  <Text style={styles.symbol}>{holding.symbol}</Text>
                  <Text style={styles.amount}>
                    {holding.amount.toLocaleString(undefined, { maximumFractionDigits: 6 })} {holding.symbol}
                  </Text>
                </View>
              </View>
              <Text style={styles.value}>{holding.value.toLocaleString(undefined, { maximumFractionDigits: 2 })} PLN</Text>
            </View>
          ))}
        </View>
      )}

      {showActivity && <Text style={[styles.sectionTitle, { marginTop: spacing.md }]}>{t('profile.recentActivity')}</Text>}
      {!showActivity ? (
        <EmptyState icon="eye-off-outline" title={t('profile.activityHidden')} hint={t('profile.activityHiddenHint')} size={40} />
      ) : recentOrders.length === 0 ? (
        <EmptyState icon="history" title={t('profile.noRecentActivity')} size={40} />
      ) : (
        <View style={styles.card}>
          {recentOrders.map((order, index) => {
            const statusInfo = orderStatusStyle(order.status);
            const date = order.createdAt
              ? new Date(order.createdAt).toLocaleDateString(LOCALE_BY_LANGUAGE[language], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '—';
            return (
              <View key={order.id} style={[styles.row, index < recentOrders.length - 1 && styles.borderBottom]}>
                <View style={styles.info}>
                  <CurrencyIcon symbol={order.currencyCode} size={32} style={{ marginRight: 8 }} />
                  <View style={styles.details}>
                    <Text style={styles.symbol}>{t('common.order')} {order.currencyCode}</Text>
                    <Text style={styles.amount}>{date}</Text>
                  </View>
                </View>
                <View style={styles.trailing}>
                  <Text style={styles.value}>
                    {(order.totalPrice ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })} PLN
                  </Text>
                  <Text style={[styles.amount, { color: statusInfo.color }]}>{orderStatusLabel(order.status, t)}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

function EmptyState({
  icon,
  title,
  hint,
  size = 48,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  hint?: string;
  size?: number;
}): React.JSX.Element {
  return (
    <View style={styles.emptyWrap}>
      <MaterialCommunityIcons name={icon} size={size} color={colors.textMuted} />
      <Text style={styles.emptyText}>{title}</Text>
      {hint ? <Text style={styles.emptySubtext}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.lg },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  borderBottom: { borderBottomWidth: 1, borderBottomColor: colors.border },
  info: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  icon: { fontSize: 22, color: colors.text, width: 32, textAlign: 'center', marginRight: 8 },
  details: { flex: 1 },
  symbol: { fontSize: 15, fontWeight: '700', color: colors.text },
  amount: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  value: { fontSize: 15, fontWeight: '700', color: colors.text },
  trailing: { alignItems: 'flex-end' },
  loadingContainer: { padding: spacing.xl, alignItems: 'center' },
  emptyWrap: { alignItems: 'center', paddingTop: spacing.xl },
  emptyText: { color: colors.textSecondary, marginTop: spacing.md, fontSize: 16 },
  emptySubtext: { color: colors.textMuted, fontSize: 13, marginTop: 4, textAlign: 'center', paddingHorizontal: spacing.md },
});
