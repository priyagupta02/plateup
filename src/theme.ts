import { TextStyle } from 'react-native';

/**
 * Design tokens for PlateUp.
 *
 * Every screen and component pulls colors, spacing and type styles from
 * here so the app stays visually consistent and easy to re-skin.
 */

export const colors = {
  accent: '#7A4DE8',
  accentDark: '#5F35C4',
  accentSoft: '#F0EAFC',
  background: '#FFFFFF',
  surface: '#F7F5FB',
  card: '#FFFFFF',
  text: '#1C1B22',
  textMuted: '#6E6A7A',
  border: '#E7E3F1',
  danger: '#D64550',
  overlay: 'rgba(20, 16, 33, 0.55)',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.text,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.2,
    color: colors.text,
  },
  subheading: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  caption: {
    fontSize: 13,
    color: colors.textMuted,
  },
} satisfies Record<string, TextStyle>;

export const shadow = {
  card: {
    shadowColor: '#2B2140',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
} as const;
