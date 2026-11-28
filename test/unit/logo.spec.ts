import { describe, expect, it } from 'vitest'
import { LOGO_SIZE, logoShapes } from '../../shared/logo'

describe('logoShapes', () => {
  it('should draw four quarters with only the bottom right one in the signal colour', () => {
    expect(logoShapes).toEqual([
      { d: 'M0 0h52.5v21.42A56.7 56.7 0 0 1 21.42 52.5H0Z', tone: 'ink' },
      { d: 'M120 0h-52.5v21.42A56.7 56.7 0 0 0 98.58 52.5H120Z', tone: 'ink' },
      { d: 'M0 120h52.5v-21.42A56.7 56.7 0 0 0 21.42 67.5H0Z', tone: 'ink' },
      { d: 'M120 120h-52.5v-21.42A56.7 56.7 0 0 1 98.58 67.5H120Z', tone: 'signal' },
    ])
  })

  it('should put the quarters and the strip between them on whole pixels at 16 and 32 px', () => {
    for (const shape of logoShapes) {
      const side = Math.abs(Number(shape.d.match(/h(-?[\d.]+)/)![1]))
      const strip = LOGO_SIZE - 2 * side
      for (const size of [16, 32]) {
        expect(Number.isInteger(side * size / LOGO_SIZE)).toBe(true)
        expect(Number.isInteger(strip * size / LOGO_SIZE)).toBe(true)
      }
    }
  })
})
