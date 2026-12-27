import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useI18n } from '../i18n';
import { colors } from '../theme/colors';

export default function AuthBrand(): React.JSX.Element {
  const { t } = useI18n();

  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>
        <MaterialCommunityIcons name="swap-horizontal-bold" size={22} color="#FFFFFF" />
      </View>
      <Text style={styles.name}>{t('common.appName')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.4,
  },
});
