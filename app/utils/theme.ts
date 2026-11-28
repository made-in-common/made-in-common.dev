import type { Theme } from '#shared/theme'
import { defaultTheme, resolveTheme, themeColors } from '#shared/theme'

/** Returns the theme the document is showing. */
export function getDocumentTheme(): Theme {
  return resolveTheme(document.documentElement.dataset.theme)
}

/** Shows `theme` on the document and matches the browser interface colour to it. */
export function setDocumentTheme(theme: Theme) {
  const root = document.documentElement
  if (theme === defaultTheme) {
    delete root.dataset.theme
  }
  else {
    root.dataset.theme = theme
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColors[theme])
}
