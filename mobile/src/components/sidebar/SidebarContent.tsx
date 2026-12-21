import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { colors } from '../../theme/colors';
import type { TranslationKey } from '../../i18n';
import {
  ADMIN_NAV_ITEM,
  accountNavItems,
  isSidebarRouteActive,
  mainNavItems,
  type NavItem,
} from './nav';

interface SidebarContentProps {
  paddingTop: number;
  isAdmin: boolean;
  isConnected: boolean;
  pathname: string;
  segments: string[];
  t: (key: TranslationKey) => string;
  onNavigate: (path: Href) => void;
  onLogout: () => void;
}

export function SidebarContent({
  paddingTop,
  isAdmin,
  isConnected,
  pathname,
  segments,
  t,
  onNavigate,
  onLogout,
}: SidebarContentProps): React.JSX.Element {
  const isActive = (path: Href) => isSidebarRouteActive(path, pathname, segments);

  const renderNavItems = (items: NavItem[]) =>
    items.map((item) => {
      const active = isActive(item.path);
      return (
        <TouchableOpacity
          key={item.labelKey}
          style={[styles.navItem, active && styles.navItemActive]}
          onPress={() => onNavigate(item.path)}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons
            name={item.icon}
            size={20}
            color={active ? '#fff' : 'rgba(255,255,255,0.6)'}
          />
          <Text style={[styles.navText, active && styles.navTextActive]}>{t(item.labelKey)}</Text>
        </TouchableOpacity>
      );
    });

  return (
    <View style={[styles.content, { paddingTop }]}>
      <View style={[styles.logoSection, { marginTop: Platform.OS === 'ios' ? 12 : 24 }]}>
        <View>
          <Text style={styles.logoText}>{t('common.appName')}</Text>
          <Text style={styles.logoSubtext}>{t('nav.subtitle')}</Text>
        </View>
      </View>

      <Text style={styles.sectionLabel}>{t('nav.main').toUpperCase()}</Text>
      <View style={styles.navSection}>{renderNavItems(mainNavItems)}</View>

      <Text style={styles.sectionLabel}>{t('nav.account').toUpperCase()}</Text>
      <View style={styles.navSection}>
        {renderNavItems(accountNavItems)}
        {isAdmin && (
          <>
            <View style={styles.divider} />
            <TouchableOpacity
              style={[styles.navItem, isActive(ADMIN_NAV_ITEM.path) && styles.navItemActive]}
              onPress={() => onNavigate(ADMIN_NAV_ITEM.path)}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons
                name={ADMIN_NAV_ITEM.icon}
                size={20}
                color={isActive(ADMIN_NAV_ITEM.path) ? '#fff' : 'rgba(255,255,255,0.6)'}
              />
              <Text style={[styles.navText, isActive(ADMIN_NAV_ITEM.path) && styles.navTextActive]}>
                {t(ADMIN_NAV_ITEM.labelKey)}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <View style={{ flex: 1 }} />

      <View style={styles.bottomSection}>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout} activeOpacity={0.8}>
          <MaterialCommunityIcons name="logout" size={20} color="rgba(255,255,255,0.5)" />
          <Text style={styles.logoutText}>{t('nav.logout')}</Text>
        </TouchableOpacity>

        <View style={[styles.connectionStatus, !isConnected && styles.connectionStatusOffline]}>
          <Text style={styles.connectionStatusTitle}>{t('nav.connectionStatus')}</Text>
          <View style={styles.connectionStatusRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isConnected ? colors.success : colors.error },
              ]}
            />
            <Text style={styles.connectionStatusText}>
              {isConnected ? t('nav.online') : t('nav.offline')}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingVertical: 24,
    paddingHorizontal: 12,
  },
  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 12,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
  },
  logoSubtext: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.45)',
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 1.1,
    marginBottom: 6,
    marginTop: 4,
    paddingHorizontal: 16,
  },
  navSection: {
    marginBottom: 8,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 4,
  },
  navItemActive: {
    backgroundColor: colors.primary,
  },
  navText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '400',
    marginLeft: 12,
  },
  navTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 8,
    marginHorizontal: 16,
  },
  bottomSection: {
    paddingHorizontal: 4,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  logoutText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginLeft: 12,
  },
  connectionStatus: {
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.15)',
  },
  connectionStatusOffline: {
    backgroundColor: 'rgba(255, 82, 82, 0.1)',
    borderColor: 'rgba(255, 82, 82, 0.2)',
  },
  connectionStatusTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  connectionStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  connectionStatusText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.55)',
  },
});
