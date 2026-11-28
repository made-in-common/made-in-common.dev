import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const paper = { light: 'rgb(244, 244, 241)', dark: 'rgb(27, 27, 25)' }
const themeColor = { light: '#f4f4f1', dark: '#1b1b19' }

const root = (page: Page) => page.locator('html')
const control = (page: Page) => page.getByRole('button', { name: 'Dark theme' })

async function expectTheme(page: Page, theme: 'light' | 'dark') {
  await expect(root(page)).toHaveCSS('background-color', paper[theme])
  await expect(root(page)).toHaveCSS('color-scheme', theme)
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', themeColor[theme])
}

async function open(page: Page, path = '/') {
  await page.goto(path)
  await page.waitForLoadState('networkidle')
}

const getStoredTheme = (page: Page) => page.evaluate(() => localStorage.getItem('theme'))

test.describe('with a dark system setting', () => {
  test.use({ colorScheme: 'dark' })

  test('shows the light theme until another is chosen', async ({ page }) => {
    await open(page)
    await expectTheme(page, 'light')
    await expect(control(page)).toHaveAttribute('aria-pressed', 'false')
    expect(await getStoredTheme(page)).toBeNull()
  })
})

test('applies a stored theme before the first paint', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'dark')
    new MutationObserver((_, observer) => {
      if (document.documentElement?.dataset.theme !== 'dark') return
      Object.assign(window, { themeAppliedAt: performance.now() })
      observer.disconnect()
    }).observe(document, { attributes: true, childList: true, subtree: true })
  })
  await open(page)

  const { applied, paint } = await page.evaluate(() => new Promise<{ applied?: number, paint: number }>((resolve) => {
    new PerformanceObserver((list) => {
      const entry = list.getEntriesByName('first-contentful-paint')[0]
      if (entry) {
        resolve({ applied: (window as unknown as { themeAppliedAt?: number }).themeAppliedAt, paint: entry.startTime })
      }
    }).observe({ type: 'paint', buffered: true })
  }))
  expect(applied).toBeLessThan(paint)
  await expectTheme(page, 'dark')
  await expect(control(page)).toHaveAttribute('aria-pressed', 'true')
})

test('shows the stored theme while the page is held for the web font', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'))
  await page.route('**/*.woff2', async (route) => {
    await new Promise(resolve => setTimeout(resolve, 300))
    await route.continue()
  })
  await page.goto('/', { waitUntil: 'commit' })

  const held = await page.waitForFunction(() => {
    const root = document.documentElement
    return root.classList.contains('font-pending') && {
      theme: root.dataset.theme,
      background: getComputedStyle(root).backgroundColor,
    }
  })
  expect(await held.jsonValue()).toEqual({ theme: 'dark', background: paper.dark })
})

test('keeps the layout stable when the page hydrates in a stored theme', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'))
  await open(page)
  await expect(control(page)).toHaveAttribute('aria-pressed', 'true')

  const shift = await page.evaluate(() => new Promise<number>((resolve) => {
    let total = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        total += (entry as PerformanceEntry & { value: number }).value
      }
    }).observe({ type: 'layout-shift', buffered: true })
    setTimeout(() => resolve(total), 250)
  }))
  expect(shift).toBe(0)
})

test('switches the theme from the control and remembers the choice', async ({ page }) => {
  await open(page)
  await control(page).click()
  await expectTheme(page, 'dark')
  await expect(control(page)).toHaveAttribute('aria-pressed', 'true')
  expect(await getStoredTheme(page)).toBe('dark')

  await page.reload()
  await page.waitForLoadState('networkidle')
  await expectTheme(page, 'dark')
  await expect(control(page)).toHaveAttribute('aria-pressed', 'true')

  await control(page).click()
  await expectTheme(page, 'light')
  await expect(root(page)).not.toHaveAttribute('data-theme')
  await expect(control(page)).toHaveAttribute('aria-pressed', 'false')
  expect(await getStoredTheme(page)).toBeNull()

  await page.reload()
  await page.waitForLoadState('networkidle')
  await expectTheme(page, 'light')
})

test('can be operated from the keyboard and shows where focus is', async ({ page }) => {
  await open(page)
  await page.getByRole('link', { name: 'Skip to projects' }).focus()
  await page.keyboard.press('Tab')
  await expect(control(page)).toBeFocused()
  await expect(control(page)).toHaveCSS('outline-style', 'solid')
  await expect(control(page)).toHaveCSS('outline-width', '3px')

  await page.keyboard.press('Enter')
  await expectTheme(page, 'dark')
  await page.keyboard.press('Space')
  await expectTheme(page, 'light')
})

test('follows a change made in another tab', async ({ page, context }) => {
  await open(page)
  const other = await context.newPage()
  await open(other)

  await control(other).click()
  await expectTheme(page, 'dark')
  await expect(control(page)).toHaveAttribute('aria-pressed', 'true')

  await control(other).click()
  await expectTheme(page, 'light')
  await expect(control(page)).toHaveAttribute('aria-pressed', 'false')
})

test('shows the stored theme on a page that is not prerendered', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'))
  await open(page, '/no-such-page')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
  await expectTheme(page, 'dark')
  await expect(control(page)).toHaveAttribute('aria-pressed', 'true')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, colorScheme: 'dark' })

  test('shows the light theme and hides the control', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expectTheme(page, 'light')
    await expect(page.locator('.theme-toggle')).toHaveCount(1)
    await expect(page.locator('.theme-toggle')).toBeHidden()
  })
})
