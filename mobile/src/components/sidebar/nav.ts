import type { Href } from 'expo-router';
import type { MaterialCommunityIcons } from '@expo/vector-icons';
import type { TranslationKey } from '../../i18n';

export const SIDEBAR_WIDTH = 240;

export interface NavItem {
  labelKey: TranslationKey;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  path: Href;
}

export const PROFILE_ROUTE = '/profile' as Href;

export const mainNavItems: NavItem[] = [
  { labelKey: 'nav.home', icon: 'home', path: '/(tabs)' },
  { labelKey: 'nav.crypto', icon: 'chart-line', path: '/(tabs)/crypto' },
  { labelKey: 'nav.news', icon: 'newspaper-variant-outline', path: '/(tabs)/news' },
];

export const accountNavItems: NavItem[] = [
  { labelKey: 'nav.profile', icon: 'account', path: PROFILE_ROUTE },
];

export const ADMIN_NAV_ITEM: NavItem = {
  labelKey: 'common.admin',
  icon: 'shield-account',
  path: '/admin' as Href,
};

export function isSidebarRouteActive(path: Href, pathname: string, segments: string[]): boolean {
  const target = typeof path === 'string' ? path : (path as { pathname?: string }).pathname ?? '';
  const routeName = target.replace(/^\//, '');

  if (routeName === 'settings') {
    return segments.includes('settings') || segments.includes('edit-profile');
  }
  if (routeName === 'admin') {
    return segments.includes('admin');
  }
  if (routeName === 'profile') {
    return segments.includes('profile');
  }
  if (target === '/' || target === '/(tabs)' || routeName === '(tabs)') {
    return segments.length === 1 && segments[0] === '(tabs)';
  }

  return segments.includes(routeName) || pathname === target || pathname.endsWith(`/${routeName}`);
}
