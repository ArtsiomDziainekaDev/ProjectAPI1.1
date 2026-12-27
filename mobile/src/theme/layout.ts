import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const TAB_BAR_MIN_HEIGHT = 64;
export const TAB_BAR_VERTICAL_PADDING = 8;
export const TAB_BAR_MIN_BOTTOM_INSET = 10;
export const DESKTOP_BREAKPOINT = 768;

/** Extra scroll padding so content stays above the floating tab bar. */
export function floatingTabBarSpace(bottomInset: number, width: number): number {
  if (width >= DESKTOP_BREAKPOINT) return 0;
  return TAB_BAR_MIN_HEIGHT + TAB_BAR_VERTICAL_PADDING * 2 + Math.max(bottomInset, TAB_BAR_MIN_BOTTOM_INSET);
}

export function useFloatingTabBarSpace(): number {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return floatingTabBarSpace(insets.bottom, width);
}
