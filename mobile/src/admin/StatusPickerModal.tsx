import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import type { OrderStatus } from '../types';
import { ORDER_STATUSES, orderStatusLabel } from '../orders/orderStatus';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { TranslationKey } from '../i18n';

interface StatusPickerModalProps {
  orderId: number | null;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  onClose: () => void;
  onSelect: (status: OrderStatus) => void;
}

export function StatusPickerModal({
  orderId,
  t,
  onClose,
  onSelect,
}: StatusPickerModalProps): React.JSX.Element {
  const visible = orderId !== null;
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const modalScale = useRef(new Animated.Value(0.96)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(modalOpacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(modalScale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 30,
          bounciness: 6,
        }),
      ]).start();
    } else {
      modalOpacity.setValue(0);
      modalScale.setValue(0.96);
    }
  }, [visible, modalOpacity, modalScale]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.modalContent,
            {
              opacity: modalOpacity,
              transform: [{ scale: modalScale }],
            },
          ]}
        >
          <Pressable onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>
              {t('admin.orderStatusTitle', { id: orderId ?? '' })}
            </Text>
            <ScrollView style={styles.modalScroll} keyboardShouldPersistTaps="handled">
              {ORDER_STATUSES.map((status) => (
                <TouchableOpacity
                  key={status}
                  style={styles.modalOption}
                  onPress={() => onSelect(status)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.modalOptionText}>{orderStatusLabel(status, t)}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalCancel} onPress={onClose}>
              <Text style={styles.modalCancelText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 340,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  modalScroll: { maxHeight: 320 },
  modalOption: {
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: 10,
    backgroundColor: colors.surfaceLight,
    marginBottom: spacing.sm,
  },
  modalOptionText: { fontSize: 15, color: colors.text, fontWeight: '600' },
  modalCancel: {
    marginTop: spacing.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: { fontSize: 15, color: colors.textSecondary, fontWeight: '600' },
});
