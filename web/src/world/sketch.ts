/** Geometry and colour cues from the transparent ink layer only.
 * Work in fractions of its bounds, so moving or scaling a sketch changes
 * neither the inferred face nor the colours. Nothing leaves the browser. */
import { bound } from './story/model'
import { animalFor } from './story/words'

export type Colour = [number, number, number]
type Component = { x: number; y: number; w: number; h: number; size: number; colour: Colour }
const tau = Math.PI * 2

export function measureInk(data: Uint8ClampedArray, w: number) {
  const mask = new Uint8Array(w * w)
  let minX = w,
    maxX = 0,
    minY = w,
    maxY = 0,
    count = 0
  const colours = new Map<number, { n: number; rgb: Colour }>()
  for (let i = 0; i < mask.length; i++) {
    const j = i * 4
    if (data[j + 3] < 96) continue
    count++
    const x = i % w,
      y = Math.floor(i / w)
    minX = Math.min(x, minX)
    maxX = Math.max(x, maxX)
    minY = Math.min(y, minY)
    maxY = Math.max(y, maxY)
    const r = data[j],
      g = data[j + 1],
      b = data[j + 2]
    const hot = Math.max(r, g, b)
    const tinted = hot > 125 && hot - Math.min(r, g, b) > 43
    mask[i] = tinted ? 2 : 1
    if (!tinted) continue
    const key = (r >> 4) * 256 + (g >> 4) * 16 + (b >> 4)
    const value = colours.get(key) || { n: 0, rgb: [r, g, b] as Colour }
    value.n++
    colours.set(key, value)
  }
  if (!count) {
    minX = minY = 0
    maxX = maxY = w - 1
  }
  const width = Math.max(1, maxX - minX + 1),
    height = Math.max(1, maxY - minY + 1)
  const xOf = (i: number) => ((i % w) - minX + 0.5) / width
  const yOf = (i: number) => (Math.floor(i / w) - minY + 0.5) / height
  const pigment = [...colours.values()].sort((a, b) => b.n - a.n)
  const tint = pigment[0]?.n > count * 0.15 ? pigment[0].rgb : undefined
  const accent = pigment[tint ? 1 : 0]?.rgb
  // Envelope around the pen marks. Smooth angular samples fill pen gaps.
  const outline = new Float32Array(96),
    top = new Float32Array(32).fill(1)
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue
    const x = xOf(i),
      y = yOf(i)
    const a = Math.floor((((Math.atan2(0.5 - y, x - 0.5) + tau) % tau) * 96) / tau)
    outline[a] = Math.max(outline[a], Math.hypot(x - 0.5, y - 0.5) * 2)
    const j = Math.floor(x * 32)
    top[j] = Math.min(top[j], y)
  }
  const contour = Array.from(outline, (_, i) => {
    let value = 0,
      weight = 0
    for (let j = -4; j <= 4; j++) {
      const point = outline[(i + j + 96) % 96]
      if (point > 0) {
        value += point * (5 - Math.abs(j))
        weight += 5 - Math.abs(j)
      }
    }
    return bound(weight ? value / weight : 1, 0.66, 1.32)
  })
  const middle = top.slice(13, 19).sort()[2]
  const left = Math.min(...top.slice(1, 13)),
    right = Math.min(...top.slice(19, 31))
  const ears = bound(middle - Math.max(left, right), 0, 0.54)
  const forms: Component[] = []
  // Isolated dots and short lines often carry the expression. Seek a plausible
  // symmetric pair and keep the actual vertical difference.
  const queue = new Int32Array(mask.length)
  for (let i = 0; i < mask.length; i++) {
    const colour = mask[i]
    if (!colour) continue
    let end = 1,
      xx = 0,
      yy = 0,
      x0 = 1,
      y0 = 1,
      x1 = 0,
      y1 = 0
    queue[0] = i
    mask[i] = 0
    function visit(j: number) {
      if (mask[j] === colour) {
        mask[j] = 0
        queue[end++] = j
      }
    }
    for (let j = 0; j < end; j++) {
      const p = queue[j],
        x = xOf(p),
        y = yOf(p)
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y)
      xx += x
      yy += y
      visit(p - w)
      visit(p + w)
      if (p % w > 0) visit(p - 1)
      if (p % w < w - 1) visit(p + 1)
    }
    if (end < 3 || x1 - x0 > 0.47 || y1 - y0 > 0.29 || forms.length >= 70) continue
    forms.push({
      x: xx / end,
      y: yy / end,
      w: x1 - x0 + 1 / width,
      h: y1 - y0 + 1 / height,
      size: end,
      colour: [data[4 * i], data[4 * i + 1], data[4 * i + 2]],
    })
  }
  const candidates = forms.filter(
    v => v.x > 0.1 && v.x < 0.9 && v.y > 0.18 && v.y < 0.75 && v.w < 0.21 && v.h < 0.24,
  )
  let eyes: Component[] = []
  let best = Infinity
  for (const a of candidates)
    for (const b of candidates) {
      if (a.x >= 0.5 || b.x <= 0.5 || Math.abs(a.y - b.y) > 0.14 || b.x - a.x < 0.15 || b.x - a.x > 0.68)
        continue
      const score =
        Math.abs(a.y - b.y) * 3 +
        Math.abs(a.x + b.x - 1) +
        Math.abs(a.y - 0.48) +
        Math.abs(b.x - a.x - 0.36) * 0.5 +
        Math.abs(Math.log(a.size / b.size)) * 0.09 +
        (Math.max(...a.colour) > 150 ? 0.18 : 0)
      if (score < best) {
        best = score
        eyes = [a, b]
      }
    }
  const eyeY = eyes.length ? (eyes[0].y + eyes[1].y) / 2 : 0.47
  const mouth = forms
    .filter(c => Math.abs(c.x - 0.5) < 0.16 && c.y > eyeY + 0.08 && c.y < 0.94 && c.w > 0.07)
    .sort((a, b) => b.w - a.w)[0]
  const patches = forms
    .filter(
      v =>
        !eyes.includes(v) &&
        v !== mouth &&
        v.y < 0.42 &&
        v.x > 0.13 &&
        v.x < 0.87 &&
        Math.max(...v.colour) > 140 &&
        v.size > 8,
    )
    .sort((a, b) => b.size - a.size)
    .slice(0, 3)
  return {
    tint,
    accent,
    contour,
    patches,
    aspect: bound(width / height, 0.62, 1.67),
    ears,
    earTilt: bound(right - left, -0.15, 0.15),
    tilt: eyes.length ? bound(eyes[0].y - eyes[1].y, -0.09, 0.09) : 0,
    eyeY: bound(0.48 - eyeY, -0.115, 0.15),
    spacing: eyes.length ? bound((eyes[1].x - eyes[0].x) * 0.88 + 0.06, 0.26, 0.55) : 0.36,
    eyeScale: eyes.length ? bound((eyes[0].w + eyes[1].w) * 2.5 + 0.66, 0.82, 1.24) : 1,
    mouth: mouth ? bound(mouth.w * 1.9 + 0.51, 0.74, 1.36) : 1,
    hasEyes: !!eyes.length,
  }
}
export type Sketch = ReturnType<typeof measureInk>
export function suggestedAnimal(ink: Sketch, name: string) {
  return animalFor(name) || (ink.ears > 0.31 ? 'bunny' : ink.ears > 0.09 ? 'kitten' : 'free')
}
export function readSketch(image: HTMLImageElement) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 144
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(image, 0, 0, 144, 144)
  return measureInk(ctx.getImageData(0, 0, 144, 144).data, 144)
}
