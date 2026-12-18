/** @format */

/**
 * Dark theme token values.
 * Implemented against the ThemeToken contract in types.ts with an extended
 * contrast palette for dark mode.
 */

import type {ThemeToken} from './types';

export const darkTheme: ThemeToken = {
  background: '#121212',
  surface: '#1F1F1F',
  onSurface: '#FFFFFF',
  primary: '#BB86FC',
  onPrimary: '#000000',
  secondary: '#03DAC6',
  error: '#CF6679',
  border: '#3A3A3A',
  ripple: 'rgba(187, 134, 252, 0.24)',

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radii: {
    sm: 4,
    md: 8,
    lg: 16,
    full: 9999,
  },
  typography: {
    display1: {fontSize: 72, lineHeight: 88, fontWeight: '700'},
    display2: {fontSize: 60, lineHeight: 72, fontWeight: '600'},
    display3: {fontSize: 48, lineHeight: 56, fontWeight: '600'},
    display4: {fontSize: 40, lineHeight: 48, fontWeight: '500'},
    display5: {fontSize: 32, lineHeight: 40, fontWeight: '500'},
    display6: {fontSize: 24, lineHeight: 32, fontWeight: '400'},
    headline: {fontSize: 22, lineHeight: 28, fontWeight: '600'},
    body: {fontSize: 16, lineHeight: 24, fontWeight: '400'},
    caption: {fontSize: 12, lineHeight: 16, fontWeight: '400'},
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    minHeight: 48,
    borderWidth: 1,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 2,
  },
  iconSize: {
    small: 16,
    medium: 24,
    large: 32,
  },
  opacity: {
    full: 1,
    pressed: 0.7,
    disabled: 0.4,
  },
};
