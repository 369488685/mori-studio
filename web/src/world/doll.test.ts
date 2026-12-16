import { expect, it } from 'vitest'
import { renderDoll, shapes, type Recipe } from './doll'
import { measureInk, suggestedAnimal } from './sketch'
import { keys } from './story/model'

const ink = (span: number, color: number[]) => {
  const raw = new Uint8ClampedArray(96 * 96 * 4)
  for (let i = 0; i < 96; i++)
    for (let j = 0; j < 96; j++) {
      const r = Math.hypot(i - 48, j - 49)
      if (r >= 37 && r < 41) raw.set([...color, 255], (j * 96 + i) * 4)
      if (Math.hypot(Math.abs(i - 48) - span, j - 42) < 3) raw.set([24, 22, 33, 255], (j * 96 + i) * 4)
    }
  return measureInk(raw, 96)
}
const style: Recipe = { kind: 'kitten', accessory: 'scarf', colour: 'auto', expression: 'smile' }
it('adapts geometry to the drawing and retains coloured strokes', () => {
  const a = ink(12, [37, 184, 128]),
    b = ink(22, [37, 184, 128]),
    c = ink(22, [198, 42, 135])
  expect(a.tint).toEqual([37, 184, 128])
  expect(a.hasEyes).toBe(true)
  expect(a.spacing).toBeLessThan(b.spacing)
  expect(suggestedAnimal(a, '熊猫桃桃')).toBe('panda')
  const pixels = renderDoll(a, style, 140)
  const changed = renderDoll(b, style, 140)
  expect(pixels.some((v, i) => v !== changed[i])).toBe(true)
  const painted = renderDoll(c, style, 140)
  expect(changed.some((v, i) => v !== painted[i])).toBe(true)
  const rendered = renderDoll(a, style, 140)
  expect(pixels.every((v, i) => v === rendered[i])).toBe(true)
})
it('can model even a single dot and export transparent edges for every animal', () => {
  const data = new Uint8ClampedArray(40 * 40 * 4)
  data.set([120, 34, 180, 255], 400)
  const a = measureInk(data, 40)
  for (const kind of keys(shapes)) {
    const pixels = renderDoll(a, { ...style, kind }, 140)
    expect(pixels[3]).toBe(0)
    expect(pixels[(70 * 140 + 70) * 4 + 3]).toBe(255)
    expect(pixels.every(Number.isFinite)).toBe(true)
  }
})
