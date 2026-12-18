/** @format */

/**
 * ThemeToken type definitions.
 *
 * Color tokens cover background, surface, onSurface, primary, secondary, and
 * error. Layout, typography, component sizing, and opacity tokens live
 * alongside the colors so primitives never need hardcoded style literals.
 * Every theme variant (dark, light, AMOLED) implements this contract.
 */

export type FontWeight = '400' | '500' | '600' | '700';

export type TypographyVariant =
  | 'display1'
  | 'display2'
  | 'display3'
  | 'display4'
  | 'display5'
  | 'display6'
  | 'headline'
  | 'body'
  | 'caption';

export interface TypographyToken {
  fontSize: number;
  lineHeight: number;
  fontWeight: FontWeight;
}

export interface SpacingToken {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
}

export interface RadiiToken {
  sm: number;
  md: number;
  lg: number;
  full: number;
}

export interface ButtonToken {
  paddingHorizontal: number;
  paddingVertical: number;
  borderRadius: number;
  minHeight: number;
  borderWidth: number;
}

export interface CardToken {
  padding: number;
  borderRadius: number;
  borderWidth: number;
  elevation: number;
}

export interface IconSizeToken {
  small: number;
  medium: number;
  large: number;
}

export interface OpacityToken {
  full: number;
  pressed: number;
  disabled: number;
}

export type ThemeToken = {
  // Color tokens
  background: string;
  surface: string;
  onSurface: string;
  primary: string;
  onPrimary: string;
  secondary: string;
  error: string;
  border: string;
  ripple: string;

  // Layout and component tokens
  spacing: SpacingToken;
  radii: RadiiToken;
  typography: Record<TypographyVariant, TypographyToken>;
  button: ButtonToken;
  card: CardToken;
  iconSize: IconSizeToken;
  opacity: OpacityToken;
};
