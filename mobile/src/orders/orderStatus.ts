import type { OrderStatus } from '../types';
import type { TranslationKey } from '../i18n';
import { colors } from '../theme/colors';

export const ORDER_STATUSES: OrderStatus[] = [
  'PENDING_PAYMENT',
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'IN_PROGRESS',
  'READY_FOR_PICKUP',
  'COMPLETED',
  'CANCELLED',
];

const LABEL_KEYS: Record<OrderStatus, TranslationKey> = {
  PENDING_PAYMENT: 'admin.pendingPayment',
  PENDING_CONFIRMATION: 'admin.pendingConfirmation',
  CONFIRMED: 'admin.confirmed',
  IN_PROGRESS: 'admin.inProgress',
  READY_FOR_PICKUP: 'admin.readyForPickup',
  COMPLETED: 'common.completed',
  CANCELLED: 'admin.cancelled',
};

export function orderStatusLabel(status: OrderStatus, t: (key: TranslationKey) => string): string {
  const key = LABEL_KEYS[status];
  return key ? t(key) : String(status).replace(/_/g, ' ');
}

export function orderStatusStyle(status: OrderStatus): { bg: string; color: string } {
  switch (status) {
    case 'COMPLETED':
      return { bg: colors.successLight, color: colors.success };
    case 'CANCELLED':
      return { bg: colors.errorLight, color: colors.error };
    case 'PENDING_PAYMENT':
    case 'PENDING_CONFIRMATION':
      return { bg: colors.warningLight, color: colors.warning };
    default:
      return { bg: colors.surfaceActive, color: colors.primaryDark };
  }
}
