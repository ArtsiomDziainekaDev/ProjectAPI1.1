import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { TAB_BAR_MIN_BOTTOM_INSET, TAB_BAR_MIN_HEIGHT, TAB_BAR_VERTICAL_PADDING } from '../theme/layout';

export interface GlassTab {
  key: string;
  label: string;
  activeIcon: keyof typeof MaterialCommunityIcons.glyphMap;
  inactiveIcon: keyof typeof MaterialCommunityIcons.glyphMap;
}

interface GlassTabBarProps {
  tabs: GlassTab[];
  activeIndex: number;
  bottomInset: number;
  blurTarget: React.RefObject<React.ComponentRef<typeof View> | null>;
  onSelect: (index: number) => void;
}

export default function GlassTabBar({
  tabs,
  activeIndex,
  bottomInset,
  blurTarget,
  onSelect,
}: GlassTabBarProps): React.JSX.Element {
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(bottomInset, TAB_BAR_MIN_BOTTOM_INSET) }]}>
      <BlurView
        intensity={70}
        tint="light"
        blurTarget={blurTarget}
        blurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
        style={styles.bar}
      >
        {tabs.map((tab, index) => {
          const active = index === activeIndex;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onSelect(index)}
              style={[styles.item, active && styles.itemActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={tab.label}
            >
              <MaterialCommunityIcons
                name={active ? tab.activeIcon : tab.inactiveIcon}
                size={22}
                color={active ? colors.tabBarActive : colors.tabBarInactive}
              />
              <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 0,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: TAB_BAR_MIN_HEIGHT,
    paddingHorizontal: 8,
    paddingVertical: TAB_BAR_VERTICAL_PADDING,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.tabBarBorder,
    backgroundColor: 'rgba(255,255,255,0.82)',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 6,
    borderRadius: 16,
  },
  itemActive: {
    backgroundColor: colors.surfaceActive,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.tabBarInactive,
  },
  labelActive: {
    color: colors.tabBarActive,
  },
});
