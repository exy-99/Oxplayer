/** @format */

/**
 * ThemedText consumes active theme token values via the useTheme hook.
 * Typography variants (display1–display6, headline, body, caption) and colors
 * are resolved entirely from theme tokens — no hardcoded style literals.
 */

import React from 'react';
import {Text, TextProps} from 'react-native';

import {useTheme} from '../ThemeContext';
import type {TypographyVariant} from '../tokens/types';

export type ThemedTextVariant = TypographyVariant;

export interface ThemedTextProps extends TextProps {
  variant?: ThemedTextVariant;
}

export const ThemedText = ({
  variant = 'body',
  style,
  children,
  ...restProps
}: ThemedTextProps): React.ReactElement => {
  const {tokens} = useTheme();
  const typography = tokens.typography[variant];

  return (
    <Text
      accessibilityRole="text"
      style={[
        {
          color: tokens.onSurface,
          fontSize: typography.fontSize,
          lineHeight: typography.lineHeight,
          fontWeight: typography.fontWeight,
        },
        style,
      ]}
      {...restProps}>
      {children}
    </Text>
  );
};

export default ThemedText;
