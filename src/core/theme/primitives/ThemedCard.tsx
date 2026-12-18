/** @format */

/**
 * ThemedCard consumes active theme token values via the useTheme hook.
 * Supports elevated and outlined variants. Background, border, padding,
 * radius, and elevation values all come from theme tokens.
 */

import React from 'react';
import {View, ViewProps, ViewStyle} from 'react-native';

import {useTheme} from '../ThemeContext';

export type ThemedCardVariant = 'elevated' | 'outlined';

export interface ThemedCardProps extends ViewProps {
  variant?: ThemedCardVariant;
}

export const ThemedCard = ({
  variant = 'elevated',
  style,
  children,
  ...restProps
}: ThemedCardProps): React.ReactElement => {
  const {tokens} = useTheme();

  const variantStyles: Record<ThemedCardVariant, ViewStyle> = {
    elevated: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.card.borderRadius,
      padding: tokens.card.padding,
      elevation: tokens.card.elevation,
    },
    outlined: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.card.borderRadius,
      padding: tokens.card.padding,
      borderWidth: tokens.card.borderWidth,
      borderColor: tokens.border,
    },
  };

  return (
    <View style={[variantStyles[variant], style]} {...restProps}>
      {children}
    </View>
  );
};

export default ThemedCard;
