import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { TranslationKey } from '../i18n';

interface ProfileFieldsProps {
  displayName: string;
  email: string;
  roleLabel: string;
  t: (key: TranslationKey) => string;
  onDisplayNameChange: (value: string) => void;
}

export function ProfileFields({
  displayName,
  email,
  roleLabel,
  t,
  onDisplayNameChange,
}: ProfileFieldsProps): React.JSX.Element {
  return (
    <View style={styles.formCard}>
      <Text style={styles.fieldLabel}>{t('editProfile.displayName')}</Text>
      <TextInput
        style={styles.textInput}
        value={displayName}
        onChangeText={onDisplayNameChange}
        placeholder={t('editProfile.enterName')}
        placeholderTextColor={colors.textMuted}
        maxLength={40}
        autoCapitalize="words"
      />

      <Text style={styles.fieldLabel}>{t('common.email')}</Text>
      <View style={styles.readOnlyField}>
        <MaterialCommunityIcons name="lock" size={16} color={colors.textMuted} style={{ marginRight: 8 }} />
        <Text style={styles.readOnlyText}>{email}</Text>
      </View>
      <Text style={styles.fieldHint}>{t('editProfile.emailLocked')}</Text>

      <Text style={styles.fieldLabel}>{t('editProfile.role')}</Text>
      <View style={styles.readOnlyField}>
        <MaterialCommunityIcons name="shield-account" size={16} color={colors.textMuted} style={{ marginRight: 8 }} />
        <Text style={styles.readOnlyText}>{roleLabel}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 8,
    marginTop: 4,
  },
  textInput: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  readOnlyField: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 4,
  },
  readOnlyText: { fontSize: 15, color: colors.textMuted, fontWeight: '500' },
  fieldHint: {
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: spacing.md,
    paddingHorizontal: 4,
  },
});
