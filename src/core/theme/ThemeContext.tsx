/** @format */

/**
 * ThemeContext provides the active theme tokens to the app via React Context.
 *
 * The theme preference is initialized from MMKV on mount (via the typed
 * preference helpers under the `themeChoice` key), falls back to the system
 * color scheme from `useColorScheme()`, and persists every change back to
 * MMKV. Three built-in themes are supported: light, dark, and AMOLED.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {useColorScheme} from 'react-native';

import {getThemeChoice, setThemeChoice} from '../storage/prefs';
import {amoledTheme} from './tokens/amoled';
import {darkTheme} from './tokens/dark';
import {lightTheme} from './tokens/light';
import type {ThemeToken} from './tokens/types';

export type ThemeMode = 'light' | 'dark' | 'amoled';

export const themes: Record<ThemeMode, ThemeToken> = {
  light: lightTheme,
  dark: darkTheme,
  amoled: amoledTheme,
};

export interface ThemeContextValue {
  /** Active theme mode. */
  theme: ThemeMode;
  /** Resolved token values for the active theme. */
  tokens: ThemeToken;
  /** Select a specific theme and persist it to MMKV. */
  setTheme: (mode: ThemeMode) => void;
  /** Cycle light → dark → AMOLED and persist the result to MMKV. */
  toggleTheme: () => void;
}

const isThemeMode = (value: string): value is ThemeMode =>
  value === 'light' || value === 'dark' || value === 'amoled';

const systemColorSchemeToThemeMode = (
  scheme: 'light' | 'dark' | null | undefined,
): ThemeMode => (scheme === 'dark' ? 'dark' : 'light');

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export interface ThemeProviderProps {
  children: React.ReactNode;
  /** Optional initial mode when the caller wants to bypass persisted state. */
  initialMode?: ThemeMode;
}

export const ThemeProvider = ({
  children,
  initialMode,
}: ThemeProviderProps): React.ReactElement => {
  const systemColorScheme = useColorScheme();

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (initialMode) {
      return initialMode;
    }

    const persisted = getThemeChoice();
    if (isThemeMode(persisted)) {
      return persisted;
    }

    return systemColorSchemeToThemeMode(systemColorScheme);
  });

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    // Persist to MMKV through the typed preference helper (`themeChoice`).
    setThemeChoice(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme: ThemeMode =
      theme === 'light' ? 'dark' : theme === 'dark' ? 'amoled' : 'light';
    setThemeState(nextTheme);
    // Persist to MMKV through the typed preference helper (`themeChoice`).
    setThemeChoice(nextTheme);
  }, [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      tokens: themes[theme],
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

/**
 * Access the active theme, resolved tokens, and theme controls.
 * Must be called inside a `ThemeProvider`.
 */
export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
