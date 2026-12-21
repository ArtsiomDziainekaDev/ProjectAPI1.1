import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import haptics from '../utils/haptics';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

export interface PickerOption<T extends string> {
  label: string;
  value: T;
}

export function PickerModal<T extends string>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
  cancelLabel,
}: {
  visible: boolean;
  title: string;
  options: PickerOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
  onClose: () => void;
  cancelLabel: string;
}): React.JSX.Element {
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const modalScale = useRef(new Animated.Value(0.96)).current;
  const isWeb = Platform.OS === 'web';

  useEffect(() => {
    if (isWeb) return;
    if (visible) {
      Animated.parallel([
        Animated.timing(modalOpacity, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.spring(modalScale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 6 }),
      ]).start();
    } else {
      modalOpacity.setValue(0);
      modalScale.setValue(0.96);
    }
  }, [visible, modalOpacity, modalScale, isWeb]);

  const ModalBody = isWeb ? View : Animated.View;
  const modalBodyStyle = isWeb
    ? styles.modalContent
    : [styles.modalContent, { opacity: modalOpacity, transform: [{ scale: modalScale }] }];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <ModalBody style={modalBodyStyle}>
          <Pressable onPress={(event) => event.stopPropagation()}>
            <Text style={styles.modalTitle}>{title}</Text>
            <View style={styles.pickerList}>
              {options.map((option) => {
                const isActive = option.value === selected;
                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[styles.pickerItem, isActive && styles.pickerItemActive]}
                    onPress={() => {
                      void haptics.lightTap();
                      onSelect(option.value);
                      onClose();
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.pickerItemText, isActive && styles.pickerItemTextActive]}>
                      {option.label}
                    </Text>
                    {isActive && <MaterialCommunityIcons name="check" size={18} color={colors.primary} />}
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity style={styles.modalCancelBtn} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.modalCancelText}>{cancelLabel}</Text>
            </TouchableOpacity>
          </Pressable>
        </ModalBody>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: 'rgba(40, 10, 70, 0.98)',
    borderRadius: 20,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  modalCancelBtn: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalCancelText: { fontSize: 15, color: colors.textSecondary, fontWeight: '600' },
  pickerList: { marginBottom: spacing.md },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 4,
    backgroundColor: colors.surfaceLight,
  },
  pickerItemActive: {
    backgroundColor: 'rgba(233,30,140,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(233,30,140,0.3)',
  },
  pickerItemText: { fontSize: 15, color: colors.text, fontWeight: '500' },
  pickerItemTextActive: { color: colors.primary, fontWeight: '700' },
});
