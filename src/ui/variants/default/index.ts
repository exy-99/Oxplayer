/** @format */
/**
 * Barrel export for the default UI variant (Material-inspired).
 *
 * UI variants import from `src/features/` and `src/core/`; contributors can
 * add new variants without touching feature logic. Cross-variant UI code is
 * never shared directly — shared patterns belong in `src/core/`.
 */

/**
 * Fixed 72px FlatList row height from CONVENTIONS.md.
 * Use with `getItemLayout` for optimal 10k-item list performance.
 */
export const FLATLIST_ROW_HEIGHT = 72;

/**
 * Theme token values for the three built-in themes (dark, light, AMOLED).
 */
export {darkTheme, lightTheme, amoledTheme} from '../../../core/theme/tokens';

/**
 * Base theme token type shared by all built-in themes.
 */
export type {ThemeToken} from '../../../core/theme/tokens/types';

/**
 * Theme context API for consuming and switching the active theme.
 */
export {ThemeProvider, useTheme} from '../../../core/theme/ThemeContext';
export type {ThemeMode} from '../../../core/theme/ThemeContext';

/**
 * Themed primitives that consume token values from the active theme.
 */
export {default as ThemedText} from '../../../core/theme/primitives/ThemedText';
export {default as ThemedButton} from '../../../core/theme/primitives/ThemedButton';
export {default as ThemedCard} from '../../../core/theme/primitives/ThemedCard';
export {default as ThemedIcon} from '../../../core/theme/primitives/ThemedIcon';

/**
 * Temporary themed debug player screen (Phase 2).
 */
export {DebugPlayerScreen} from './screens/DebugPlayerScreen';

/**
 * Feature public API consumed by screens in this variant.
 */
export * from '../../../features';
