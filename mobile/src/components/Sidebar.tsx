import React, { useCallback } from 'react';
import { colors } from '../theme/colors';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
  Alert,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { usePathname, useRouter, useSegments } from 'expo-router';
import type { Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { useConnectivity } from '../hooks/useConnectivity';
import { useSidebarDrawer } from '../hooks/useSidebarDrawer';
import { logout } from '../store/slices/authSlice';
import { useI18n } from '../i18n';
import { SidebarContent } from './sidebar/SidebarContent';
import { SIDEBAR_WIDTH } from './sidebar/nav';

export { SIDEBAR_WIDTH };

const absoluteFill = {
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isDesktop: boolean;
}

export default function Sidebar({ isOpen, onClose, isDesktop }: SidebarProps): React.JSX.Element | null {
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments() as string[];
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const isAdmin = user?.role === 'ROLE_ADMIN';
  const isConnected = useConnectivity();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const { slideAnim, overlayAnim, isVisible, panResponder } = useSidebarDrawer(isOpen, isDesktop, onClose);

  const handleNavClick = useCallback((path: Href) => {
    router.push(path);
    if (!isDesktop) onClose();
  }, [router, isDesktop, onClose]);

  const handleLogout = useCallback(() => {
    Alert.alert(
      t('nav.logoutConfirmTitle'),
      t('nav.logoutConfirmMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('nav.logout'),
          style: 'destructive',
          onPress: () => {
            dispatch(logout());
            router.replace('/(auth)/login');
            if (!isDesktop) onClose();
          },
        },
      ],
    );
  }, [dispatch, router, isDesktop, onClose, t]);

  const content = (
    <SidebarContent
      paddingTop={insets.top}
      isAdmin={isAdmin}
      isConnected={isConnected}
      pathname={pathname}
      segments={segments}
      t={t}
      onNavigate={handleNavClick}
      onLogout={handleLogout}
    />
  );

  if (isDesktop) {
    return (
      <View style={styles.desktopSidebar}>
        {Platform.OS === 'ios' ? (
          <BlurView intensity={20} tint="light" style={absoluteFill} />
        ) : (
          <View style={styles.fallbackBackground} />
        )}
        {content}
      </View>
    );
  }

  if (!isVisible) {
    return null;
  }

  return (
    <View style={[absoluteFill, { zIndex: 100 }]} pointerEvents="box-none">
      <Animated.View
        style={[styles.overlay, { opacity: overlayAnim }]}
        pointerEvents={isOpen ? 'auto' : 'none'}
      >
        <TouchableOpacity style={absoluteFill} onPress={onClose} activeOpacity={1} />
      </Animated.View>

      <Animated.View
        style={[styles.mobileSidebar, { transform: [{ translateX: slideAnim }] }]}
        {...panResponder.panHandlers}
      >
        {Platform.OS === 'ios' ? (
          <BlurView intensity={30} tint="light" style={absoluteFill} />
        ) : (
          <View style={styles.fallbackBackground} />
        )}
        {content}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...absoluteFill,
    backgroundColor: 'rgba(23,28,40,0.35)',
    zIndex: 99,
  },
  desktopSidebar: {
    width: SIDEBAR_WIDTH,
    height: '100%',
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    overflow: 'hidden',
  },
  mobileSidebar: {
    position: 'absolute',
    backgroundColor: colors.surface,
    top: 0,
    left: 0,
    bottom: 0,
    width: SIDEBAR_WIDTH,
    zIndex: 100,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    overflow: 'hidden',
  },
  fallbackBackground: {
    ...absoluteFill,
    backgroundColor: colors.surface,
  },
});
