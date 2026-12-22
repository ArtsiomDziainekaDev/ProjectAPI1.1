import React from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { TranslationKey } from '../i18n';

interface ProfileCardProps {
  displayName: string;
  email: string;
  roleLabel: string;
  avatarUri: string | null;
  avatarLetter: string;
  totalPortfolio: number;
  completedCount: number;
  orderCount: number;
  showPortfolio: boolean;
  opacity: Animated.Value;
  translateY: Animated.Value;
  t: (key: TranslationKey) => string;
}

export function ProfileCard({
  displayName,
  email,
  roleLabel,
  avatarUri,
  avatarLetter,
  totalPortfolio,
  completedCount,
  orderCount,
  showPortfolio,
  opacity,
  translateY,
  t,
}: ProfileCardProps): React.JSX.Element {
  return (
    <Animated.View
      style={[
        styles.profileCard,
        { opacity, transform: [{ translateY }] },
      ]}
    >
      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarLetter}>{avatarLetter}</Text>
          )}
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{displayName}</Text>
          <Text style={styles.email}>{email}</Text>
        </View>
      </View>

      <View style={styles.badges}>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{roleLabel}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <View style={styles.statLabel}>
            <MaterialCommunityIcons name="wallet" size={13} color={colors.textMuted} />
            <Text style={styles.statLabelText}>{t('profile.totalPortfolio')}</Text>
          </View>
          <Text style={styles.statValue}>
            {showPortfolio ? `${totalPortfolio.toLocaleString(undefined, { maximumFractionDigits: 0 })} PLN` : '••••'}
          </Text>
        </View>
        <View style={[styles.stat, styles.statBorder]}>
          <View style={styles.statLabel}>
            <MaterialCommunityIcons name="check-circle-outline" size={13} color={colors.textMuted} />
            <Text style={styles.statLabelText}>{t('profile.completed')}</Text>
          </View>
          <Text style={styles.statValue}>{completedCount}</Text>
        </View>
        <View style={[styles.stat, styles.statBorder]}>
          <View style={styles.statLabel}>
            <MaterialCommunityIcons name="receipt" size={13} color={colors.textMuted} />
            <Text style={styles.statLabelText}>{t('common.orders')}</Text>
          </View>
          <Text style={styles.statValue}>{orderCount}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    backgroundColor: colors.surface, borderRadius: 20,
    padding: spacing.lg, borderWidth: 1, borderColor: colors.border,
    marginBottom: spacing.md,
    width: '100%',
  },
  avatarWrap: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: spacing.md },
  avatar: {
    width: 56, height: 56, borderRadius: 28,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
    backgroundColor: 'rgba(233, 30, 140, 0.5)',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarLetter: { fontSize: 24, fontWeight: '700', color: '#fff' },
  userInfo: { flex: 1 },
  userName: { fontSize: 18, fontWeight: '700', color: colors.text },
  email: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  badges: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  roleBadge: {
    backgroundColor: colors.surfaceLight, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: colors.border,
  },
  roleText: { fontSize: 11, color: colors.textSecondary, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md,
  },
  stat: { flex: 1 },
  statBorder: { borderLeftWidth: 1, borderLeftColor: colors.border, paddingLeft: spacing.sm },
  statLabel: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  statLabelText: { fontSize: 11, color: colors.textMuted },
  statValue: { fontSize: 16, fontWeight: '800', color: colors.text },
});
