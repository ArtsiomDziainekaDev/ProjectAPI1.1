import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { router, type Href } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../src/hooks/useRedux';
import { logout } from '../../src/store/slices/authSlice';
import { fetchMyOrders } from '../../src/store/slices/ordersSlice';
import { loadProfile } from '../../src/store/slices/profileSlice';
import type { OrderDTO } from '../../src/types';
import FadeInScreen from '../../src/components/FadeInScreen';
import { OrderCard } from '../../src/components/OrderCard';
import haptics from '../../src/utils/haptics';
import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';
import { getCryptoMeta } from '../../src/services/cryptoService';
import { PortfolioPanel, type Holding } from '../../src/profile/PortfolioPanel';
import { ProfileCard } from '../../src/profile/ProfileCard';
import { isTranslationKey, useI18n } from '../../src/i18n';

function buildHoldings(orders: OrderDTO[]): Holding[] {
  const map = new Map<string, Holding>();
  for (const o of orders) {
    if (o.status !== 'COMPLETED') continue;
    const meta = getCryptoMeta(o.currencyCode);
    const current = map.get(o.currencyCode);
    if (current) {
      current.amount += o.amount;
      current.value += o.totalPrice ?? 0;
    } else {
      map.set(o.currencyCode, {
        symbol: o.currencyCode,
        icon: meta.icon,
        amount: o.amount,
        value: o.totalPrice ?? 0,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.value - a.value);
}

export default function ProfileScreen(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const { language, t } = useI18n();
  const { user } = useAppSelector((s) => s.auth);
  const { myOrders, loading, error, fromCache } = useAppSelector((s) => s.orders);
  const { settings, loaded: profileLoaded } = useAppSelector((s) => s.profile);

  const [activeTab, setActiveTab] = useState<'portfolio' | 'orders'>('portfolio');

  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(cardTranslateY, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [cardOpacity, cardTranslateY]);

  const loadOrders = useCallback(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (!profileLoaded) dispatch(loadProfile());
  }, [dispatch, profileLoaded]);

  const holdings = useMemo(() => buildHoldings(myOrders), [myOrders]);
  const recentOrders = useMemo(
    () => [...myOrders]
      .sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime())
      .slice(0, 5),
    [myOrders]
  );
  const totalPortfolio = useMemo(
    () => holdings.reduce((sum, h) => sum + h.value, 0),
    [holdings]
  );
  const completedCount = useMemo(
    () => myOrders.filter((o) => o.status === 'COMPLETED').length,
    [myOrders]
  );
  const displayName = settings.displayName.trim() || user?.email?.split('@')[0] || t('profile.guest');
  const avatarLetter = (displayName || user?.email || '?').charAt(0).toUpperCase();
  const showPortfolio = settings.privacy.showPortfolio;
  const showActivity = settings.privacy.showActivity;
  const orderErrorText = error && isTranslationKey(error) ? t(error) : error;

  useEffect(() => {
    if (!showActivity && activeTab === 'orders') setActiveTab('portfolio');
  }, [activeTab, showActivity]);

  const handleLogout = async (): Promise<void> => {
    await haptics.warning();
    dispatch(logout());
    router.replace('/(auth)/login');
  };

  return (
    <FadeInScreen>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 70 }]}
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons name="account" size={20} color={colors.textSecondary} />
          </View>
          <View>
            <Text style={styles.headerTitle}>{t('profile.title')}</Text>
            <Text style={styles.headerSubtitle}>{t('profile.subtitle')}</Text>
          </View>
        </View>

        <ProfileCard
          displayName={displayName}
          email={user?.email ?? t('profile.notSignedIn')}
          roleLabel={user?.role ? user.role.replace('ROLE_', '') : t('profile.guest')}
          avatarUri={settings.avatarUri}
          avatarLetter={avatarLetter}
          totalPortfolio={totalPortfolio}
          completedCount={completedCount}
          orderCount={myOrders.length}
          showPortfolio={showPortfolio}
          opacity={cardOpacity}
          translateY={cardTranslateY}
          t={t}
        />

        <TouchableOpacity
          style={styles.mainSettingsButton}
          onPress={() => router.push('/settings')}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="cog-outline" size={22} color="#fff" style={{ marginRight: 12 }} />
          <Text style={styles.mainSettingsButtonText}>{t('nav.settings')}</Text>
          <MaterialCommunityIcons name="chevron-right" size={22} color="rgba(255,255,255,0.3)" style={{ marginLeft: 'auto' }} />
        </TouchableOpacity>

        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'portfolio' && styles.tabBtnActive]}
            onPress={() => setActiveTab('portfolio')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, activeTab === 'portfolio' && styles.tabTextActive]}>
              {t('profile.portfolioOverview')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'orders' && styles.tabBtnActive]}
            onPress={() => setActiveTab('orders')}
            activeOpacity={0.8}
            disabled={!showActivity}
          >
            <Text style={[styles.tabText, activeTab === 'orders' && styles.tabTextActive]}>
              {t('profile.orderHistory')}
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'portfolio' ? (
          <PortfolioPanel
            holdings={holdings}
            recentOrders={recentOrders}
            loading={loading}
            orderCount={myOrders.length}
            showPortfolio={showPortfolio}
            showActivity={showActivity}
            language={language}
            t={t}
          />
        ) : showActivity ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('profile.orderHistory')}</Text>
            {fromCache && (
              <View style={styles.offlineBanner}>
                <MaterialCommunityIcons name="cloud-off-outline" size={14} color={colors.warning} />
                <Text style={styles.offlineText}>{t('profile.cached')}</Text>
              </View>
            )}
            
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : orderErrorText && myOrders.length === 0 ? (
              <View style={styles.emptyWrap}>
                <MaterialCommunityIcons name="alert-circle-outline" size={48} color={colors.error} />
                <Text style={styles.errorText}>{orderErrorText}</Text>
              </View>
            ) : myOrders.length === 0 ? (
              <View style={styles.emptyWrap}>
                <MaterialCommunityIcons name="receipt" size={64} color={colors.textMuted} />
                <Text style={styles.emptyText}>{t('profile.noOrders')}</Text>
              </View>
            ) : (
              myOrders.map((order, index) => (
                <OrderCard key={order.id} item={order} index={index} language={language} t={t} />
              ))
            )}
          </View>
        ) : (
          <View style={styles.emptyWrap}>
            <MaterialCommunityIcons name="eye-off-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>{t('profile.activityHidden')}</Text>
            <Text style={styles.emptySubtext}>{t('profile.activityHiddenHint')}</Text>
          </View>
        )}

        {user?.role === 'ROLE_ADMIN' && (
          <TouchableOpacity
            style={styles.adminButton}
            onPress={() => router.push('/admin' as Href)}
            activeOpacity={0.85}
          >
            <MaterialCommunityIcons name="shield-account" size={20} color="#fff" />
            <Text style={styles.adminButtonText}>{t('profile.adminPanel')}</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons name="logout" size={20} color={colors.error} />
          <Text style={styles.logoutText}>{t('profile.logout')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </FadeInScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md, paddingBottom: spacing.xl },

  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: spacing.md },
  headerIcon: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
  headerSubtitle: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },

  mainSettingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: spacing.md,
  },
  mainSettingsButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  tabsContainer: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    gap: 8,
  },
  tabBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: '#fff',
  },

  section: { marginBottom: spacing.lg },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.md },

  emptySubtext: { color: colors.textMuted, fontSize: 12, marginTop: 4, textAlign: 'center', paddingHorizontal: spacing.md },

  loadingContainer: { padding: spacing.xl, alignItems: 'center' },
  emptyWrap: { alignItems: 'center', paddingTop: spacing.xl },
  emptyText: { color: colors.textSecondary, marginTop: spacing.md, fontSize: 16 },
  errorText: { color: colors.error, textAlign: 'center', marginTop: spacing.md, fontSize: 15 },
  offlineBanner: {
    backgroundColor: colors.warningLight, padding: spacing.sm, borderRadius: 8, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  offlineText: { color: colors.warning, fontSize: 12, fontWeight: '500' },

  adminButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, backgroundColor: colors.secondary,
    paddingVertical: 14, borderRadius: 14, marginBottom: spacing.md,
  },
  adminButtonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  logoutButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, paddingVertical: 14, borderRadius: 14,
    backgroundColor: colors.errorLight, borderWidth: 1, borderColor: 'rgba(255,82,82,0.2)',
  },
  logoutText: { color: colors.error, fontSize: 15, fontWeight: '600' },
});
