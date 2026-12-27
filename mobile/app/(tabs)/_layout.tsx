import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform, useWindowDimensions } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Redirect, Stack, usePathname, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppSelector } from '../../src/hooks/useRedux';
import { colors } from '../../src/theme/colors';
import Sidebar from '../../src/components/Sidebar';
import { mainNavItems, accountNavItems, isSidebarRouteActive } from '../../src/components/sidebar/nav';
import { useI18n } from '../../src/i18n';
import GlassTabBar from '../../src/components/GlassTabBar';
import { DESKTOP_BREAKPOINT } from '../../src/theme/layout';

const activeIcons = ['home', 'chart-line', 'newspaper', 'account'] as const;
const inactiveIcons = ['home-outline', 'chart-line', 'newspaper-variant-outline', 'account-outline'] as const;
const tabs = [...mainNavItems, ...accountNavItems];

export default function MainLayout(): React.JSX.Element {
  const { isAuthenticated, authChecked } = useAppSelector((s) => s.auth);
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments() as string[];
  const { t } = useI18n();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const blurTarget = useRef<React.ComponentRef<typeof View>>(null);
  const currentTab = tabs.findIndex((item) => isSidebarRouteActive(item.path, pathname, segments));
  const activeTab = currentTab < 0 && (segments.includes('settings') || segments.includes('edit-profile'))
    ? tabs.length - 1 : currentTab;
  const hideAppHeader = segments.includes('admin');
  const screens = <Stack screenOptions={{ headerShown: false, animation: 'none' }} />;

  if (!authChecked) {
    return <View style={styles.loader}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  return (
    <View style={[styles.container, isDesktop && { flexDirection: 'row-reverse' }]}>
      <StatusBar style="dark" />
      <View style={styles.main}>
        {!isDesktop && !hideAppHeader && (
          <View style={[styles.header, { paddingTop: insets.top }]}>
            <View style={styles.brand}>
              <View style={styles.brandIcon}>
                <MaterialCommunityIcons name="swap-horizontal-bold" size={21} color="#FFFFFF" />
              </View>
              <Text style={styles.brandText} numberOfLines={1}>{t('common.appName')}</Text>
            </View>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => setSidebarOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={t('nav.openMenu')}
            >
              <MaterialCommunityIcons name="menu" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
        )}
        {Platform.OS === 'android' && !isDesktop ? (
          <BlurTargetView ref={blurTarget} style={styles.content}>{screens}</BlurTargetView>
        ) : <View style={styles.content}>{screens}</View>}
        {!isDesktop && (
          <GlassTabBar
            tabs={tabs.map((item, index) => ({
              key: item.labelKey, label: t(item.labelKey),
              activeIcon: activeIcons[index], inactiveIcon: inactiveIcons[index],
            }))}
            activeIndex={activeTab}
            bottomInset={insets.bottom}
            blurTarget={blurTarget}
            onSelect={(index) => router.navigate(tabs[index].path)}
          />
        )}
      </View>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} isDesktop={isDesktop} />
    </View>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  container: { flex: 1, flexDirection: 'row', backgroundColor: colors.background },
  main: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 },
  header: {
    backgroundColor: colors.surface,
    minHeight: 52,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  brandText: { flexShrink: 1, fontSize: 18, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  menuButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
});
