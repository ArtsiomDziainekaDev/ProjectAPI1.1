import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppSelector } from '../hooks/useRedux';
import { api } from '../api/client';
import FadeInScreen from '../components/FadeInScreen';
import haptics from '../utils/haptics';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useFloatingTabBarSpace } from '../theme/layout';
import type { OrderStatus } from '../types';
import { useI18n } from '../i18n';
import { AdminOrderCard, type AdminOrder } from '../admin/AdminOrderCard';
import { StatusPickerModal } from '../admin/StatusPickerModal';

export default function AdminScreen(): React.JSX.Element | null {
  const isAdmin = useAppSelector((s) => s.auth.isAdmin);
  const insets = useSafeAreaInsets();
  const tabBarSpace = useFloatingTabBarSpace();
  const { t } = useI18n();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [statusModalOrder, setStatusModalOrder] = useState<AdminOrder | null>(null);

  const fetchOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      setError(null);
      const res = await api.get<AdminOrder[]>('/api/admin/orders');
      setOrders(res.data ?? []);
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'response' in e
        ? (e as { response?: { data?: { message?: string } } }).response?.data?.message
        : null;
      setError(msg || t('admin.errorLoading'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      if (!isAdmin) {
        router.replace('/(tabs)');
        return;
      }
      fetchOrders(false);
    }, [isAdmin, fetchOrders])
  );

  const updateStatus = useCallback(async (orderId: number, newStatus: OrderStatus) => {
    try {
      setUpdatingId(orderId);
      await api.put(`/api/admin/orders/${orderId}/status`, { newStatus });
      await haptics.success();
      await fetchOrders(false);
    } catch (e: unknown) {
      await haptics.error();
      const msg = e && typeof e === 'object' && 'response' in e
        ? (e as { response?: { data?: { message?: string } } }).response?.data?.message
        : null;
      Alert.alert(t('admin.errorTitle'), msg || t('admin.statusChangeFailed'));
    } finally {
      setUpdatingId(null);
    }
  }, [fetchOrders, t]);

  const openStatusModal = useCallback((order: AdminOrder) => {
    void haptics.mediumTap();
    setStatusModalOrder(order);
  }, []);

  const closeStatusModal = useCallback(() => {
    void haptics.lightTap();
    setStatusModalOrder(null);
  }, []);

  const onSelectStatus = useCallback(
    async (newStatus: OrderStatus) => {
      if (!statusModalOrder) return;
      closeStatusModal();
      await updateStatus(statusModalOrder.id, newStatus);
    },
    [statusModalOrder, closeStatusModal, updateStatus]
  );

  if (!isAdmin) {
    return null;
  }

  return (
    <FadeInScreen>
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <TouchableOpacity
            onPress={async () => {
              await haptics.lightTap();
              router.back();
            }}
            style={styles.backBtn}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('admin.title')}</Text>
        </View>
        {error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity
              onPress={async () => {
                await haptics.lightTap();
                fetchOrders(false);
              }}
            >
              <Text style={styles.retryText}>{t('common.retry')}</Text>
            </TouchableOpacity>
          </View>
        )}
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={orders}
            renderItem={({ item }) => (
              <AdminOrderCard
                order={item}
                updating={updatingId === item.id}
                t={t}
                onUpdateStatus={() => openStatusModal(item)}
              />
            )}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={[styles.list, { paddingBottom: tabBarSpace }]}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => fetchOrders(true)}
                colors={[colors.primary]}
              />
            }
            ListEmptyComponent={
              <View style={styles.centered}>
                <Text style={styles.emptyText}>{t('admin.empty')}</Text>
              </View>
            }
          />
        )}

        <StatusPickerModal
          orderId={statusModalOrder?.id ?? null}
          t={t}
          onClose={closeStatusModal}
          onSelect={onSelectStatus}
        />
      </View>
    </FadeInScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingTop: 12,
    paddingBottom: 14,
    paddingHorizontal: spacing.md,
  },
  backBtn: { marginRight: spacing.sm, padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  errorBanner: {
    backgroundColor: colors.warningLight,
    padding: spacing.sm,
    alignItems: 'center',
  },
  errorText: { color: colors.warning, fontSize: 14 },
  retryText: { color: colors.primary, fontWeight: '600', marginTop: 4 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
  list: { padding: spacing.md },
  emptyText: { color: colors.textSecondary, fontSize: 16 },
});
