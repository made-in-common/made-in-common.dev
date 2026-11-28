import { describe, expect, it } from 'vitest'
import { defaultTheme, getOtherTheme, getStoredTheme, resolveTheme } from '../../shared/theme'

describe('resolveTheme', () => {
  it('should show the light theme when nothing is stored', () => {
    expect(defaultTheme).toBe('light')
    expect(resolveTheme(null)).toBe('light')
    expect(resolveTheme(undefined)).toBe('light')
  })

  it('should show a stored theme', () => {
    expect(resolveTheme('dark')).toBe('dark')
    expect(resolveTheme('light')).toBe('light')
  })

  it('should ignore a stored value that is not a theme', () => {
    expect(resolveTheme('')).toBe('light')
    expect(resolveTheme('sepia')).toBe('light')
    expect(resolveTheme('constructor')).toBe('light')
  })
})

describe('getStoredTheme', () => {
  it('should store a theme other than the default', () => {
    expect(getStoredTheme('dark')).toBe('dark')
  })

  it('should clear the choice when going back to the default', () => {
    expect(getStoredTheme(defaultTheme)).toBeNull()
  })

  it('should come back to nothing stored after two presses of the control', () => {
    const first = getOtherTheme(resolveTheme(null))
    expect(getStoredTheme(first)).toBe('dark')
    expect(getStoredTheme(getOtherTheme(resolveTheme(first)))).toBeNull()
  })
})
