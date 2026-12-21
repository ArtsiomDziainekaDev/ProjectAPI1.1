import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { OrderStatus } from '../types';
import { orderStatusLabel } from '../orders/orderStatus';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { TranslationKey } from '../i18n';

export interface AdminOrder {
  id: number;
  userId: number;
  userEmail: string;
  currencyCode: string;
  amount: number;
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

interface AdminOrderCardProps {
  order: AdminOrder;
  updating: boolean;
  t: (key: TranslationKey) => string;
  onUpdateStatus: () => void;
}

export function AdminOrderCard({
  order,
  updating,
  t,
  onUpdateStatus,
}: AdminOrderCardProps): React.JSX.Element {
  return (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <Text style={styles.label}>{t('admin.user')}</Text>
        <Text style={styles.value}>{order.userEmail}</Text>
      </View>
      <View style={styles.cardRow}>
        <Text style={styles.label}>{t('admin.currencyAmount')}</Text>
        <Text style={styles.value}>{order.currencyCode} — {order.amount}</Text>
      </View>
      <View style={styles.cardRow}>
        <Text style={styles.label}>{t('admin.sum')}</Text>
        <Text style={styles.value}>{(order.totalPrice ?? 0).toFixed(2)} PLN</Text>
      </View>
      <View style={styles.cardRow}>
        <Text style={styles.label}>{t('common.status')}</Text>
        <Text style={styles.statusText}>{orderStatusLabel(order.status, t)}</Text>
      </View>
      <TouchableOpacity
        style={[styles.statusButton, updating && styles.statusButtonDisabled]}
        onPress={onUpdateStatus}
        disabled={updating}
      >
        {updating ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <>
            <MaterialCommunityIcons name="pencil" size={18} color="#fff" />
            <Text style={styles.statusButtonText}>{t('admin.updateStatus')}</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { fontSize: 13, color: colors.textSecondary },
  value: { fontSize: 14, color: colors.text, fontWeight: '600' },
  statusText: { fontSize: 14, color: colors.primary, fontWeight: '600' },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: spacing.sm,
  },
  statusButtonDisabled: { opacity: 0.7 },
  statusButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
