import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import FadeInScreen from '../../src/components/FadeInScreen';
import { api } from '../../src/api/client';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { useAppDispatch, useAppSelector } from '../../src/hooks/useRedux';
import { fetchCrypto } from '../../src/store/slices/cryptoSlice';
import { createOrder } from '../../src/store/slices/ordersSlice';
import { CalculatorCard } from '../../src/home/CalculatorCard';
import { FavoriteCoins } from '../../src/home/FavoriteCoins';
import { isTranslationKey, TranslationKey, useI18n } from '../../src/i18n';

interface Currency {
  symbol: string;
  name: string;
  icon: string;
  price: number;
  change24h: number;
  type: 'crypto' | 'fiat';
}

interface FiatDefinition {
  symbol: string;
  nameKey: TranslationKey;
  icon: string;
  type: 'fiat';
}

const FIAT_META: FiatDefinition[] = [
  { symbol: 'USD', nameKey: 'currency.usd', icon: '$', type: 'fiat' },
  { symbol: 'EUR', nameKey: 'currency.eur', icon: '€', type: 'fiat' },
  { symbol: 'GBP', nameKey: 'currency.gbp', icon: '£', type: 'fiat' },
  { symbol: 'PLN', nameKey: 'currency.pln', icon: 'zł', type: 'fiat' },
];

const REFRESH_INTERVAL_MS = 30_000;
const MAX_FAVORITES = 3;

export default function HomeScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { t } = useI18n();
  const { list: cryptoList, loading: cryptoLoading } = useAppSelector((s) => s.crypto);
  const { createLoading, error: orderError } = useAppSelector((s) => s.orders);

  const [fromCurrency, setFromCurrency] = useState('BTC');
  const [toCurrency, setToCurrency] = useState('ETH');
  const [fromAmount, setFromAmount] = useState('1');
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [isEditingFavs, setIsEditingFavs] = useState(false);
  const [fiatPrices, setFiatPrices] = useState<Record<string, number>>({ USD: 1 });

  useEffect(() => {
    dispatch(fetchCrypto());
    const interval = setInterval(() => {
      dispatch(fetchCrypto());
    }, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [dispatch]);

  useEffect(() => {
    let cancelled = false;
    const fetchFiatPrices = async () => {
      const next: Record<string, number> = { USD: 1 };
      await Promise.all(
        FIAT_META.filter((f) => f.symbol !== 'USD').map(async (fiat) => {
          try {
            const { data } = await api.get<number>(
              `/api/currencies/external-rate?base=${fiat.symbol}&target=USD&percent=0`
            );
            if (!cancelled && typeof data === 'number' && data > 0) {
              next[fiat.symbol] = data;
            }
          } catch {
            /* Skip fiat pairs that cannot be loaded. */
          }
        })
      );
      if (!cancelled) setFiatPrices(next);
    };
    fetchFiatPrices();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchFavorites = async () => {
      try {
        const { data } = await api.get<string[]>('/api/crypto/favorites');
        if (!cancelled && Array.isArray(data)) {
          setFavorites(data);
        }
      } catch {
        if (!cancelled) {
          Alert.alert(t('common.error'), t('home.favoritesLoadFailed'));
        }
      }
    };
    fetchFavorites();
    return () => { cancelled = true; };
  }, [t]);

  const cryptoCurrencies = useMemo<Currency[]>(
    () =>
      cryptoList.map((c) => ({
        symbol: c.symbol,
        name: c.name,
        icon: c.icon,
        price: c.marketPrice,
        change24h: c.priceChangePercent24h,
        type: 'crypto',
      })),
    [cryptoList]
  );

  const fiatCurrencies = useMemo<Currency[]>(
    () =>
      FIAT_META
        .filter((f) => fiatPrices[f.symbol] != null && fiatPrices[f.symbol] > 0)
        .map((f) => ({
          symbol: f.symbol,
          name: t(f.nameKey),
          icon: f.icon,
          price: fiatPrices[f.symbol],
          change24h: 0,
          type: 'fiat' as const,
        })),
    [fiatPrices, t]
  );

  const allCurrencies = useMemo<Currency[]>(
    () => [...cryptoCurrencies, ...fiatCurrencies],
    [cryptoCurrencies, fiatCurrencies]
  );

  const pricesByCode = useMemo(() => {
    const map = new Map<string, Currency>();
    for (const c of allCurrencies) map.set(c.symbol, c);
    return map;
  }, [allCurrencies]);

  const fromInfo = pricesByCode.get(fromCurrency);
  const toInfo = pricesByCode.get(toCurrency);

  const parsedAmount = Number.parseFloat(fromAmount.replace(',', '.'));
  const isAmountValid = Number.isFinite(parsedAmount) && parsedAmount > 0;

  const converted = useMemo(() => {
    if (!fromInfo || !toInfo || !isAmountValid || toInfo.price === 0) return '0';
    const value = (parsedAmount * fromInfo.price) / toInfo.price;
    return value.toFixed(8).replace(/\.?0+$/, '');
  }, [fromInfo, toInfo, isAmountValid, parsedAmount]);

  const exchangeRate = useMemo(() => {
    if (!fromInfo || !toInfo || toInfo.price === 0) return '...';
    return (fromInfo.price / toInfo.price).toFixed(6).replace(/\.?0+$/, '');
  }, [fromInfo, toInfo]);

  const handleSwap = useCallback(() => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  }, [fromCurrency, toCurrency]);

  const handlePlaceOrder = useCallback(async () => {
    if (!isAmountValid) {
      Alert.alert(t('home.invalidAmount'), t('home.invalidAmountMessage'));
      return;
    }
    const targetAmount = Number.parseFloat(converted);
    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      Alert.alert(t('home.invalidConversion'), t('home.invalidConversionMessage'));
      return;
    }
    const result = await dispatch(createOrder({ currencyCode: toCurrency, amount: targetAmount }));
    if (createOrder.fulfilled.match(result)) {
      Alert.alert(
        t('home.orderPlaced'),
        t('home.orderPlacedMessage', {
          id: result.payload.id,
          amount: result.payload.amount,
          currency: result.payload.currencyCode,
        })
      );
    } else {
      const rawMessage = (result.payload as string | undefined) ?? orderError ?? 'home.orderFailed';
      const message = isTranslationKey(rawMessage) ? t(rawMessage) : rawMessage;
      Alert.alert(t('home.orderFailed'), message);
    }
  }, [dispatch, toCurrency, converted, isAmountValid, orderError, t]);

  const handleRemoveFavorite = useCallback(async (symbol: string) => {
    try {
      await api.delete(`/api/crypto/favorites/${symbol}`);
      setFavorites((prev) => prev.filter((f) => f !== symbol));
    } catch {
      Alert.alert(t('common.error'), t('home.favoriteUpdateFailed'));
    }
  }, [t]);

  const handleAddFavorite = useCallback(async (symbol: string) => {
    if (favorites.length >= MAX_FAVORITES) {
      Alert.alert(t('home.limitReached'), t('home.limitReachedMessage', { count: MAX_FAVORITES }));
      return;
    }
    try {
      await api.post(`/api/crypto/favorites/${symbol}`);
      setFavorites((prev) => (prev.includes(symbol) ? prev : [...prev, symbol]));
    } catch {
      Alert.alert(t('common.error'), t('home.favoriteUpdateFailed'));
    }
  }, [favorites.length, t]);

  const favoriteCryptos = useMemo(
    () => favorites
      .map((s) => cryptoCurrencies.find((c) => c.symbol === s))
      .filter((c): c is Currency => Boolean(c)),
    [favorites, cryptoCurrencies]
  );

  const availableToAdd = useMemo(
    () => cryptoCurrencies.filter((c) => !favorites.includes(c.symbol)),
    [cryptoCurrencies, favorites]
  );

  const initialLoading = cryptoLoading && cryptoList.length === 0;

  return (
    <FadeInScreen>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 70 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons name="calculator-variant" size={22} color={colors.textSecondary} />
          </View>
          <View>
            <Text style={styles.title}>{t('home.calculatorTitle')}</Text>
            <Text style={styles.subtitle}>{t('home.calculatorSubtitle')}</Text>
          </View>
        </View>

        <CalculatorCard
          loading={initialLoading}
          currencies={allCurrencies}
          fromCurrency={fromCurrency}
          toCurrency={toCurrency}
          fromAmount={fromAmount}
          converted={converted}
          exchangeRate={exchangeRate}
          amountValid={isAmountValid}
          ordering={createLoading}
          showFromPicker={showFromPicker}
          showToPicker={showToPicker}
          fromInfo={fromInfo}
          toInfo={toInfo}
          t={t}
          onFromCurrency={(symbol) => { setFromCurrency(symbol); setShowFromPicker(false); }}
          onToCurrency={(symbol) => { setToCurrency(symbol); setShowToPicker(false); }}
          onAmount={setFromAmount}
          onToggleFromPicker={() => setShowFromPicker((open) => !open)}
          onToggleToPicker={() => setShowToPicker((open) => !open)}
          onSwap={handleSwap}
          onPlaceOrder={handlePlaceOrder}
        />

        <FavoriteCoins
          favorites={favoriteCryptos}
          availableToAdd={availableToAdd}
          editing={isEditingFavs}
          canAdd={favorites.length < MAX_FAVORITES}
          t={t}
          onToggleEdit={() => setIsEditingFavs((editing) => !editing)}
          onRemove={handleRemoveFavorite}
          onAdd={handleAddFavorite}
        />
      </ScrollView>
    </FadeInScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md, paddingBottom: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: spacing.lg },
  headerIcon: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: colors.surface,
    justifyContent: 'center', alignItems: 'center',
  },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
});
