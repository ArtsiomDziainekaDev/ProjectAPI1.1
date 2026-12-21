import type { OrderStatus } from '../types';

export const ORDER_STATUSES: OrderStatus[] = [
  'PENDING_PAYMENT',
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'IN_PROGRESS',
  'READY_FOR_PICKUP',
  'COMPLETED',
  'CANCELLED',
];

const LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'Oczekuje płatności',
  PENDING_CONFIRMATION: 'Oczekuje potwierdzenia',
  CONFIRMED: 'Potwierdzony',
  IN_PROGRESS: 'W trakcie',
  READY_FOR_PICKUP: 'Gotowy do odbioru',
  COMPLETED: 'Zakończony',
  CANCELLED: 'Anulowany',
};

const HEX_COLORS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: '#ff9800',
  PENDING_CONFIRMATION: '#2196f3',
  CONFIRMED: '#4caf50',
  IN_PROGRESS: '#9c27b0',
  READY_FOR_PICKUP: '#00bcd4',
  COMPLETED: '#388e3c',
  CANCELLED: '#f44336',
};

const CHIP_COLORS: Record<OrderStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  PENDING_PAYMENT: 'warning',
  PENDING_CONFIRMATION: 'info',
  CONFIRMED: 'primary',
  IN_PROGRESS: 'secondary',
  READY_FOR_PICKUP: 'success',
  COMPLETED: 'success',
  CANCELLED: 'error',
};

export function orderStatusLabel(status: OrderStatus): string {
  return LABELS[status] ?? status;
}

export function orderStatusHex(status: OrderStatus): string {
  return HEX_COLORS[status] ?? '#757575';
}

export function orderStatusChipColor(
  status: OrderStatus
): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' {
  return CHIP_COLORS[status] ?? 'default';
}
