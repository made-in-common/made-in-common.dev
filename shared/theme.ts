export const themes = ['light', 'dark'] as const
export type Theme = typeof themes[number]

/** Theme shown to a visitor who has not chosen one. */
export const defaultTheme: Theme = 'light'

/** `localStorage` key holding the visitor's choice. Only a choice other than the default is stored. */
export const themeStorageKey = 'theme'

/** Page background of each theme, used for the `theme-color` meta. */
export const themeColors: Record<Theme, string> = {
  light: '#f4f4f1',
  dark: '#1b1b19',
}

/** Returns the theme to show for a stored value. */
export function resolveTheme(stored: string | null | undefined): Theme {
  return themes.find(theme => theme === stored) ?? defaultTheme
}

/**
 * Returns the value to store so that `theme` is shown on the next visit. The default is not stored,
 * so going back to it clears the choice.
 */
export function getStoredTheme(theme: Theme): Theme | null {
  return theme === defaultTheme ? null : theme
}

/** Returns the theme the control switches to from `theme`. */
export function getOtherTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark'
}
