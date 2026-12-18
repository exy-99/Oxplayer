/** @format */

/**
 * Hook for consuming theme tokens in functional components.
 * Provides typed access to the active theme's token values.
 */

import {useTheme as useThemeContext} from './ThemeContext';
import type {ThemeToken} from './tokens/types';

/**
 * Get the resolved token object for the active theme.
 */
export const useThemeTokens = (): ThemeToken => {
  const {tokens} = useThemeContext();
  return tokens;
};

/**
 * Get an individual token value by name for the active theme.
 */
export const useToken = <K extends keyof ThemeToken>(
  tokenName: K,
): ThemeToken[K] => {
  const tokens = useThemeTokens();
  return tokens[tokenName];
};
