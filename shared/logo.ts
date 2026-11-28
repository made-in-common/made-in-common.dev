import type { MarkShape } from './mark.ts'

/** Size of the square viewBox the logo is drawn in. */
export const LOGO_SIZE = 120

/** Width of the paper strip between the quarters: 2 px when the logo is 16 px wide. */
const STRIP = LOGO_SIZE / 8

const SIDE = (LOGO_SIZE - STRIP) / 2
const RADIUS = round(SIDE * 1.08)

/** Length of the straight edge each quarter keeps along the strip before its arc begins. */
const EDGE = round(Math.sqrt(RADIUS ** 2 - SIDE ** 2))

/** The logo: four quarter circles around a space they share, with the bottom right one in the signal colour. */
export const logoShapes: MarkShape[] = [
  { d: quarter(0, 0, 1, 1), tone: 'ink' },
  { d: quarter(LOGO_SIZE, 0, -1, 1), tone: 'ink' },
  { d: quarter(0, LOGO_SIZE, 1, -1), tone: 'ink' },
  { d: quarter(LOGO_SIZE, LOGO_SIZE, -1, -1), tone: 'signal' },
]

/** A quarter with its square corner at (`x`, `y`), where `dx` and `dy` point from that corner into the logo. */
function quarter(x: number, y: number, dx: 1 | -1, dy: 1 | -1) {
  return `M${x} ${y}h${dx * SIDE}v${dy * EDGE}A${RADIUS} ${RADIUS} 0 0 ${dx * dy > 0 ? 1 : 0} ${x + dx * EDGE} ${y + dy * SIDE}H${x}Z`
}

function round(value: number) {
  return Math.round(value * 100) / 100
}
