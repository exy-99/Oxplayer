/** @format */

/**
 * ThemedButton consumes active theme token values via the useTheme hook.
 * Supports primary, secondary, danger, and text variants with pressed-state
 * opacity and Android ripple feedback. Every color, spacing, radius, and
 * sizing value comes from theme tokens.
 */

import React from 'react';
import {
  Pressable,
  PressableProps,
  StyleProp,
  Text,
  ViewStyle,
} from 'react-native';

import {useTheme} from '../ThemeContext';

export type ThemedButtonVariant = 'primary' | 'secondary' | 'danger' | 'text';

export interface ThemedButtonProps
  extends Omit<PressableProps, 'style' | 'children'> {
  variant?: ThemedButtonVariant;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export const ThemedButton = ({
  variant = 'primary',
  style,
  disabled,
  children,
  ...restProps
}: ThemedButtonProps): React.ReactElement => {
  const {tokens} = useTheme();

  const variantColors: Record<
    ThemedButtonVariant,
    {backgroundColor: string; borderColor: string; labelColor: string}
  > = {
    primary: {
      backgroundColor: tokens.primary,
      borderColor: tokens.primary,
      labelColor: tokens.onPrimary,
    },
    secondary: {
      backgroundColor: tokens.surface,
      borderColor: tokens.border,
      labelColor: tokens.onSurface,
    },
    danger: {
      backgroundColor: tokens.error,
      borderColor: tokens.error,
      labelColor: tokens.onSurface,
    },
    text: {
      backgroundColor: tokens.background,
      borderColor: tokens.background,
      labelColor: tokens.primary,
    },
  };

  const colors = variantColors[variant];
  const typography = tokens.typography.body;
  const isTextChild =
    typeof children === 'string' || typeof children === 'number';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{disabled: Boolean(disabled)}}
      android_ripple={{color: tokens.ripple}}
      disabled={disabled}
      style={({pressed}) => [
        {
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          borderWidth: tokens.button.borderWidth,
          borderRadius: tokens.button.borderRadius,
          paddingHorizontal: tokens.button.paddingHorizontal,
          paddingVertical: tokens.button.paddingVertical,
          minHeight: tokens.button.minHeight,
          opacity: disabled
            ? tokens.opacity.disabled
            : pressed
            ? tokens.opacity.pressed
            : tokens.opacity.full,
        },
        style,
      ]}
      {...restProps}>
      {isTextChild ? (
        <Text
          style={{
            color: colors.labelColor,
            fontSize: typography.fontSize,
            lineHeight: typography.lineHeight,
            fontWeight: typography.fontWeight,
          }}>
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
};

export default ThemedButton;
