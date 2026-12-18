/** @format */

/**
 * ThemedIcon consumes active theme token values via the useTheme hook.
 * Applies size and color from theme tokens and supports small, medium, and
 * large variants. Renders the supplied glyph through React Native Text so the
 * core theme layer stays dependency-free.
 */

import React from 'react';
import {Text, TextProps} from 'react-native';

import {useTheme} from '../ThemeContext';
import type {ThemeToken} from '../tokens/types';

export type ThemedIconVariant = 'small' | 'medium' | 'large';

export type ThemedIconColorToken = keyof Pick<
  ThemeToken,
  'onSurface' | 'primary' | 'secondary' | 'error'
>;

export interface ThemedIconProps extends Omit<TextProps, 'children'> {
  /** Glyph/character to render (e.g. an icon-font symbol). */
  name?: string;
  children?: React.ReactNode;
  variant?: ThemedIconVariant;
  /** Optional explicit pixel size; defaults to the variant's theme token. */
  size?: number;
  /** Theme color token to apply; defaults to `onSurface`. */
  colorToken?: ThemedIconColorToken;
}

export const ThemedIcon = ({
  name,
  children,
  variant = 'medium',
  size,
  colorToken = 'onSurface',
  style,
  ...restProps
}: ThemedIconProps): React.ReactElement => {
  const {tokens} = useTheme();
  const iconSize = size ?? tokens.iconSize[variant];

  return (
    <Text
      accessibilityRole="image"
      style={[
        {
          color: tokens[colorToken],
          fontSize: iconSize,
          lineHeight: iconSize,
        },
        style,
      ]}
      {...restProps}>
      {name ?? children}
    </Text>
  );
};

export default ThemedIcon;
