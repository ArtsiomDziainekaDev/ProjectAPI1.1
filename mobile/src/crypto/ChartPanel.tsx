import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import type { CryptoView } from '../types';
import type { TimeFilter } from '../services/cryptoService';
import type { TranslationKey } from '../i18n';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import CurrencyIcon from '../components/CurrencyIcon';

const TIME_FILTERS: ReadonlyArray<TimeFilter> = ['1H', '24H', '7D', '1M', '1Y'];

interface ChartPanelProps {
  crypto: CryptoView;
  timeFilter: TimeFilter;
  chartData: number[];
  chartLabels: string[];
  chartLoading: boolean;
  chartWidth: number;
  formatPrice: (price: number) => string;
  t: (key: TranslationKey) => string;
  onTimeFilter: (filter: TimeFilter) => void;
}

export function ChartPanel({
  crypto,
  timeFilter,
  chartData,
  chartLabels,
  chartLoading,
  chartWidth,
  formatPrice,
  t,
  onTimeFilter,
}: ChartPanelProps): React.JSX.Element {
  const positive = crypto.priceChangePercent24h >= 0;

  return (
    <View style={styles.chartCard}>
      <View style={styles.chartHeader}>
        <View style={styles.chartCoinInfo}>
          <CurrencyIcon symbol={crypto.symbol} size={40} />
          <View>
            <Text style={styles.chartCoinName}>{crypto.name}</Text>
            <Text style={styles.chartCoinSymbol}>{crypto.symbol}/USDT</Text>
          </View>
        </View>
      </View>

      <View style={styles.chartPriceRow}>
        <Text style={styles.chartPrice}>{formatPrice(crypto.marketPrice)}</Text>
        <View style={[styles.changeBadge, { backgroundColor: positive ? colors.successLight : colors.errorLight }]}>
          <MaterialCommunityIcons
            name={positive ? 'trending-up' : 'trending-down'}
            size={14}
            color={positive ? colors.success : colors.error}
          />
          <Text style={[styles.changeBadgeText, { color: positive ? colors.success : colors.error }]}>
            {positive ? '+' : ''}{crypto.priceChangePercent24h.toFixed(2)}%
          </Text>
        </View>
      </View>

      <View style={styles.timeFilters}>
        {TIME_FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[styles.timeBtn, timeFilter === filter && styles.timeBtnActive]}
            onPress={() => onTimeFilter(filter)}
            activeOpacity={0.7}
          >
            <Text style={[styles.timeBtnText, timeFilter === filter && styles.timeBtnTextActive]}>{filter}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.chartContainer}>
        {chartLoading ? (
          <View style={styles.chartLoading}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : chartData.length > 0 ? (
          <LineChart
            data={{ labels: chartLabels, datasets: [{ data: chartData }] }}
            width={chartWidth}
            height={200}
            withInnerLines={false}
            withOuterLines={false}
            withDots={false}
            withShadow={false}
            chartConfig={{
              backgroundColor: 'transparent',
              backgroundGradientFrom: 'rgba(255,255,255,0)',
              backgroundGradientTo: 'rgba(255,255,255,0)',
              decimalPlaces: 2,
              color: () => crypto.chartColor,
              labelColor: () => colors.textMuted,
              propsForBackgroundLines: { stroke: 'transparent' },
              propsForLabels: { fontSize: 10 },
              fillShadowGradientFrom: crypto.chartColor,
              fillShadowGradientFromOpacity: 0.2,
              fillShadowGradientTo: crypto.chartColor,
              fillShadowGradientToOpacity: 0,
            }}
            bezier
            style={{ borderRadius: 12, marginLeft: -16 }}
          />
        ) : (
          <Text style={styles.noChart}>{t('crypto.noChart')}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chartCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  chartCoinInfo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chartCoinIcon: { fontSize: 26, color: colors.text, width: 32, textAlign: 'center' },
  chartCoinName: { fontSize: 15, fontWeight: '700', color: colors.text },
  chartCoinSymbol: { fontSize: 13, color: colors.textMuted },
  chartPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  chartPrice: { fontSize: 26, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  changeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  changeBadgeText: { fontSize: 13, fontWeight: '700' },
  timeFilters: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  timeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timeBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  timeBtnText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  timeBtnTextActive: { color: '#FFFFFF', fontWeight: '700' },
  chartContainer: { minHeight: 200, justifyContent: 'center', alignItems: 'center' },
  chartLoading: { height: 200, justifyContent: 'center', alignItems: 'center' },
  noChart: { color: colors.textMuted, textAlign: 'center', paddingVertical: 60, fontSize: 14 },
});
