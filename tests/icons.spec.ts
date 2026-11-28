import { expect, test } from '@playwright/test'

test('serves the favicon and the touch icon the page links to', async ({ page, request }) => {
  await page.goto('/')

  for (const [rel, type] of [['icon', 'image/svg+xml'], ['apple-touch-icon', 'image/png']] as const) {
    const href = await page.locator(`link[rel="${rel}"]`).getAttribute('href')
    const response = await request.get(href!)
    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain(type)
  }
})

test('draws the favicon for light and dark browser interfaces', async ({ request }) => {
  const favicon = await (await request.get('/favicon.svg')).text()
  expect(favicon).toContain('@media (prefers-color-scheme:dark)')
  expect(favicon.match(/<path /g)).toHaveLength(4)
})
