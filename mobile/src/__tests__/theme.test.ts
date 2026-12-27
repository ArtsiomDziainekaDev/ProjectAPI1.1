import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

describe('theme', () => {
  it('keeps text and primary buttons readable on white', () => {
    for (const foreground of [colors.text, colors.textSecondary, colors.textMuted, colors.primary]) {
      expect((luminance(colors.surface) + 0.05) / (luminance(foreground) + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps white labels readable on primary buttons', () => {
    expect((luminance('#FFFFFF') + 0.05) / (luminance(colors.primary) + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
  it('colors should have required keys', () => {
    expect(colors.primary).toBeDefined();
    expect(colors.background).toBeDefined();
    expect(colors.error).toBeDefined();
    expect(colors.text).toBeDefined();
  });

  it('spacing should have numeric values', () => {
    expect(typeof spacing.md).toBe('number');
    expect(typeof spacing.lg).toBe('number');
    expect(spacing.md).toBeGreaterThan(0);
  });
});
