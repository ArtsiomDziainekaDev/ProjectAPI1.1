import React from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { TranslationKey } from '../i18n';
import CurrencyIcon from '../components/CurrencyIcon';

export interface CalculatorCurrency {
  symbol: string;
  name: string;
  icon: string;
}

interface CalculatorCardProps {
  loading: boolean;
  currencies: CalculatorCurrency[];
  fromCurrency: string;
  toCurrency: string;
  fromAmount: string;
  converted: string;
  exchangeRate: string;
  amountValid: boolean;
  ordering: boolean;
  showFromPicker: boolean;
  showToPicker: boolean;
  fromInfo?: CalculatorCurrency;
  toInfo?: CalculatorCurrency;
  t: (key: TranslationKey) => string;
  onFromCurrency: (symbol: string) => void;
  onToCurrency: (symbol: string) => void;
  onAmount: (value: string) => void;
  onToggleFromPicker: () => void;
  onToggleToPicker: () => void;
  onSwap: () => void;
  onPlaceOrder: () => void;
}

export function CalculatorCard({
  loading,
  currencies,
  fromCurrency,
  toCurrency,
  fromAmount,
  converted,
  exchangeRate,
  amountValid,
  ordering,
  showFromPicker,
  showToPicker,
  fromInfo,
  toInfo,
  t,
  onFromCurrency,
  onToCurrency,
  onAmount,
  onToggleFromPicker,
  onToggleToPicker,
  onSwap,
  onPlaceOrder,
}: CalculatorCardProps): React.JSX.Element {
  return (
    <View style={styles.calcCard}>
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ paddingVertical: 40 }} />
      ) : (
        <>
          <View style={styles.currencyPanel}>
          <Text style={styles.label}>{t('home.from')}</Text>
          <CurrencyPicker
            currencies={currencies}
            selected={fromCurrency}
            info={fromInfo}
            open={showFromPicker}
            onToggle={onToggleFromPicker}
            onSelect={onFromCurrency}
          />
          <TextInput
            style={[styles.amountInput, !amountValid && styles.amountInputInvalid]}
            value={fromAmount}
            onChangeText={onAmount}
            keyboardType="decimal-pad"
            placeholderTextColor={colors.textMuted}
            placeholder="0.00"
          />
          {!amountValid && <Text style={styles.errorText}>{t('home.positiveNumber')}</Text>}
          </View>

          <View style={styles.swapRow}>
            <TouchableOpacity style={styles.swapButton} onPress={onSwap} activeOpacity={0.8}>
              <MaterialCommunityIcons name="swap-vertical" size={22} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.currencyPanel}>
          <Text style={styles.label}>{t('home.to')}</Text>
          <CurrencyPicker
            currencies={currencies}
            selected={toCurrency}
            info={toInfo}
            open={showToPicker}
            onToggle={onToggleToPicker}
            onSelect={onToCurrency}
          />
          <View style={styles.resultInput}>
            <Text style={styles.resultText}>{converted}</Text>
          </View>
          </View>

          <View style={styles.rateRow}>
            <Text style={styles.rateLabel}>{t('home.exchangeRate')}</Text>
            <Text style={styles.rateValue}>1 {fromCurrency} = {exchangeRate} {toCurrency}</Text>
          </View>

          <TouchableOpacity
            style={[styles.placeOrderBtn, (ordering || !amountValid) && { opacity: 0.7 }]}
            onPress={onPlaceOrder}
            disabled={ordering || !amountValid}
            activeOpacity={0.8}
          >
            {ordering ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <MaterialCommunityIcons name="cart" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.placeOrderText}>{t('home.placeOrder')}</Text>
              </>
            )}
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

function CurrencyPicker({
  currencies,
  selected,
  info,
  open,
  onToggle,
  onSelect,
}: {
  currencies: CalculatorCurrency[];
  selected: string;
  info?: CalculatorCurrency;
  open: boolean;
  onToggle: () => void;
  onSelect: (symbol: string) => void;
}): React.JSX.Element {
  return (
    <>
      <TouchableOpacity style={styles.selector} onPress={onToggle} activeOpacity={0.8}>
        <CurrencyIcon symbol={selected} size={26} />
        <Text style={styles.selectorText}>{info?.name ?? selected}{info?.name ? ` (${selected})` : ''}</Text>
        <MaterialCommunityIcons name="chevron-down" size={20} color={colors.textMuted} />
      </TouchableOpacity>
      {open && (
        <View style={styles.pickerList}>
          {currencies.map((currency) => (
            <TouchableOpacity
              key={currency.symbol}
              style={[styles.pickerItem, currency.symbol === selected && styles.pickerItemActive]}
              onPress={() => onSelect(currency.symbol)}
            >
              <CurrencyIcon symbol={currency.symbol} size={26} />
              <Text style={styles.pickerItemText}>{currency.name} ({currency.symbol})</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  calcCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  currencyPanel: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  label: { fontSize: 13, color: colors.textSecondary, fontWeight: '500', marginBottom: 8 },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
  },
  selectorIcon: { fontSize: 20, color: colors.text },
  selectorText: { flex: 1, color: colors.text, fontSize: 15, fontWeight: '600' },
  pickerList: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
    overflow: 'hidden',
  },
  pickerItem: { paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  pickerItemActive: { backgroundColor: colors.surfaceActive },
  pickerItemText: { color: colors.text, fontSize: 14 },
  amountInput: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  amountInputInvalid: { borderColor: colors.error },
  errorText: { color: colors.error, fontSize: 13, marginBottom: 4 },
  swapRow: { alignItems: 'center', marginVertical: 8 },
  swapButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
    ...Platform.select({
      ios: { shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8 },
      android: { elevation: 6 },
    }),
  },
  resultInput: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.surfaceActive,
  },
  resultText: { color: colors.primaryDark, fontSize: 24, fontWeight: '700' },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    marginTop: 14,
    marginBottom: 16,
  },
  rateLabel: { fontSize: 13, color: colors.textMuted },
  rateValue: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  placeOrderBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeOrderText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
