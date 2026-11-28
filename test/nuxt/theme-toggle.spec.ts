import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ThemeToggle from '~/components/ThemeToggle.vue'

describe('ThemeToggle', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  it('should start from the theme the document is showing', async () => {
    document.documentElement.dataset.theme = 'dark'
    const wrapper = await mountSuspended(ThemeToggle)

    expect(wrapper.get('button').attributes('aria-pressed')).toBe('true')
  })

  it('should store a choice of dark and clear it when going back to light', async () => {
    const wrapper = await mountSuspended(ThemeToggle)
    const button = wrapper.get('button')
    expect(button.attributes('aria-pressed')).toBe('false')

    await button.trigger('click')
    expect(button.attributes('aria-pressed')).toBe('true')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')

    await button.trigger('click')
    expect(button.attributes('aria-pressed')).toBe('false')
    expect(document.documentElement.dataset.theme).toBeUndefined()
    expect(localStorage.getItem('theme')).toBeNull()
  })

  it('should still switch the theme when storage is unavailable', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('The operation is insecure.', 'SecurityError')
    })
    const wrapper = await mountSuspended(ThemeToggle)

    await wrapper.get('button').trigger('click')
    expect(wrapper.get('button').attributes('aria-pressed')).toBe('true')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
