import { writeFile } from 'node:fs/promises'
import { Renderer } from '@takumi-rs/core'
import { fromHtml } from '@takumi-rs/helpers/html'
import { LOGO_SIZE, logoShapes } from '../shared/logo.ts'

const light = { paper: '#f4f4f1', ink: '#0a0a0a', signal: '#d40a14' }
const dark = { ink: '#e8e8e4', signal: '#f8423f' }

const TOUCH_ICON_SIZE = 180
const TOUCH_ICON_LOGO_SIZE = 108

const svg = (content: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO_SIZE} ${LOGO_SIZE}">${content}</svg>`

const favicon = svg([
  `<style>.ink{fill:${light.ink}}.signal{fill:${light.signal}}@media (prefers-color-scheme:dark){.ink{fill:${dark.ink}}.signal{fill:${dark.signal}}}</style>`,
  ...logoShapes.map(shape => `<path class="${shape.tone}" d="${shape.d}"/>`),
].join(''))
await writeFile(new URL('../public/favicon.svg', import.meta.url), `${favicon}\n`)

const logo = svg(logoShapes.map(shape => `<path d="${shape.d}" fill="${light[shape.tone]}"/>`).join(''))
const { node, css } = fromHtml(`
<div style="display:flex;align-items:center;justify-content:center;width:${TOUCH_ICON_SIZE}px;height:${TOUCH_ICON_SIZE}px;background:${light.paper}">
  <img src="data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}" width="${TOUCH_ICON_LOGO_SIZE}" height="${TOUCH_ICON_LOGO_SIZE}" />
</div>`)
const png = await new Renderer().render(node, {
  width: TOUCH_ICON_SIZE,
  height: TOUCH_ICON_SIZE,
  stylesheets: css,
})
await writeFile(new URL('../public/apple-touch-icon.png', import.meta.url), png)
