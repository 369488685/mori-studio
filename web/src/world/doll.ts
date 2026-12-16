import { png, tints } from './clay'
import { animals, bound } from './story/model'
import type { Colour, Sketch } from './sketch'

export const shapes = { free: '跟着轮廓', ...animals }
export const expressions = { smile: '微笑', wink: '眨眼', laugh: '大笑', sleep: '闭眼' }
export const accessories = { auto: '搭配', flower: '小花', scarf: '围巾', bow: '蝴蝶结', none: '不要配饰' }
export type Recipe = {
  kind: keyof typeof shapes
  colour: 'auto' | keyof typeof tints
  expression: keyof typeof expressions
  accessory: keyof typeof accessories
}
const coats: Record<Recipe['kind'], Colour> = {
  free: [165, 124, 235],
  bunny: [255, 248, 234],
  kitten: [255, 167, 61],
  puppy: [255, 212, 139],
  bear: [187, 103, 62],
  panda: [255, 249, 225],
  fox: [241, 103, 41],
  frog: [136, 213, 68],
  chick: [255, 204, 43],
  penguin: [55, 77, 118],
  dino: [58, 196, 171],
}
const cream: Colour = [255, 246, 218],
  white: Colour = [255, 251, 243],
  ink: Colour = [48, 30, 51],
  pink: Colour = [255, 138, 154],
  gold: Colour = [255, 192, 39],
  dark: Colour = [52, 48, 70],
  teal: Colour = [47, 184, 181]
const blend = (a: Colour, b: Colour, t: number) => a.map((v, i) => v * (1 - t) + b[i] * t) as Colour
const unit = (x: number) => bound(x, 0, 1)
export function coatFor(sketch: Sketch, recipe: Recipe) {
  if (recipe.colour !== 'auto') return tints[recipe.colour] as Colour
  return sketch.tint ? blend(sketch.tint, white, 0.12) : coats[recipe.kind]
}

/** Orthographic clay sculpt. Rasterise rounded solids into a common depth
 * buffer; each piece has real volume and occludes the pieces below it. */
export function renderDoll(sketch: Sketch, recipe: Recipe, w = 420) {
  const kind = recipe.kind
  const h = kind === 'bunny' ? 2.58 : kind === 'free' ? 2.22 : 2.13
  const scale = w / h
  const z = new Float32Array(w * w).fill(-3)
  const data = new Uint8ClampedArray(w * w * 4)
  const { sqrt, cos, sin, abs, ceil, floor, min, max } = Math
  const screenX = (x: number) => x * scale + w * 0.5
  const screenY = (y: number) => w * 0.955 - y * scale
  const at = (x: number, y: number) => z[Math.round(screenY(y)) * w + Math.round(screenX(x))] || 0
  function oval(
    x: number,
    y: number,
    depth: number,
    rx: number,
    ry: number,
    rz: number,
    c: Colour,
    angle = 0,
    taper = 0,
    silhouette = false,
  ) {
    const cx = screenX(x),
      cy = screenY(y),
      u = cos(angle),
      v = sin(angle)
    const sw = ceil((rx * abs(u) + ry * abs(v)) * scale * (silhouette ? 1.36 : 1 + abs(taper)))
    const sh = ceil((ry * abs(u) + rx * abs(v)) * scale * (silhouette ? 1.36 : 1 + abs(taper)))
    const right = min(w - 1, ceil(cx + sw)),
      bottom = min(w - 1, ceil(cy + sh))
    for (let iy = max(0, floor(cy - sh)); iy <= bottom; iy++) {
      const b = (cy - iy) / scale
      for (let ix = max(0, floor(cx - sw)); ix <= right; ix++) {
        const a = (ix - cx) / scale
        const py = (b * u + a * v) / ry
        const px = (a * u - b * v) / (rx * (1 - py * taper))
        let r = px * px + py * py
        if (silhouette) {
          const angle = ((Math.atan2(py, px) * 48) / Math.PI + 96) % 96
          const j = floor(angle),
            f = angle - j
          const radius = sketch.contour[j] * (1 - f) + sketch.contour[(j + 1) % 96] * f
          r /= (1 + (radius - 1) * (0.44 + 0.5 * unit(r))) ** 2
        }
        if (r >= 1) continue
        const i = iy * w + ix
        const level = depth + rz * sqrt(1 - r)
        if (z[i] > level) continue
        z[i] = level
        const j = i * 4
        data[j] = c[0]
        data[j + 1] = c[1]
        data[j + 2] = c[2]
        data[j + 3] = 255
      }
    }
  }
  // A stroke sits on the visible surface. Sample it before adding any clay,
  // so neighbouring beads cannot build an unintended spike.
  function stroke(points: number[][], radius: number, c: Colour) {
    const shape = points.map(([x, y]) => [x, y, at(x, y)])
    for (let i = 1; i < shape.length; i++) {
      const [x0, y0, z0] = shape[i - 1],
        [x1, y1, z1] = shape[i]
      const steps = ceil(Math.hypot(x1 - x0, y1 - y0) * scale)
      for (let j = 0; j <= steps; j++) {
        const a = j / max(steps, 1)
        oval(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, z0 + (z1 - z0) * a, radius, radius, radius, c)
      }
    }
  }
  const coat = coatFor(sketch, recipe)
  const rim = blend(coat, ink, 0.33)
  const accent = sketch.accent || (['bear', 'kitten', 'fox'].includes(kind) ? teal : ([244, 78, 100] as Colour))
  const decoration = recipe.accessory === 'auto' ? (kind === 'bunny' ? 'flower' : 'scarf') : recipe.accessory
  const bird = kind === 'chick' || kind === 'penguin'
  const foot = bird
    ? ([251, 138, 37] as Colour)
    : kind === 'panda' || kind === 'fox'
      ? dark
      : blend(coat, cream, 0.39)
  const wide = bound(0.66 + (sketch.aspect - 1) * 0.14, 0.595, 0.742)
  const high = bound(0.574 - (sketch.aspect - 1) * 0.075, 0.519, 0.622)
  const headY = 1.139
  const headX = -0.027
  if (kind === 'kitten' || kind === 'fox') {
    oval(0.58, 0.424, -0.13, 0.144, 0.406, 0.153, coat, 0.635)
    oval(0.766, 0.663, -0.1, 0.127, 0.181, 0.134, cream, 0.56)
  }
  if (kind === 'dino') {
    oval(0.483, 0.333, -0.07, 0.462, 0.187, 0.26, coat, -0.226, 0.1)
    for (const [x, y] of [
      [0.73, 0.538],
      [0.51, 0.493],
      [-0.302, 1.622],
      [0.011, 1.704],
      [0.308, 1.634],
    ])
      oval(x, y, -0.09, 0.122, 0.171, 0.12, gold, x * 0.9, 0.278)
  }
  oval(0.02, 0.51, 0, 0.45, 0.459, 0.374, coat, 0, 0.06)
  oval(-0.018, 0.403, 0.223, 0.322, 0.315, 0.184, cream)
  for (const s of [-1, 1]) {
    oval(0.218 * s, 0.126, 0.18, 0.193, 0.127, 0.151, foot, 0.045 * s)
    oval(0.409 * s, 0.465, 0.207, 0.14, 0.244, 0.163, kind === 'panda' ? dark : coat, 0.377 * s)
    const a = s * (0.23 + sketch.earTilt * s)
    if (kind === 'bunny') {
      const ear = 0.494 + sketch.ears * 0.093 + s * sketch.earTilt * 0.36
      oval(0.311 * s, 1.856, -0.04, 0.18, ear, 0.156, coat, a)
      oval(0.317 * s, 1.89, 0.043, 0.106, ear * 0.747, 0.103, pink, a)
    }
    if (kind === 'bear' || kind === 'panda') {
      oval(0.456 * s, 1.575, -0.042, 0.234, 0.246, 0.173, kind === 'panda' ? dark : coat)
      oval(0.462 * s, 1.6, 0.048, 0.156, 0.17, 0.107, kind === 'panda' ? ink : rim)
    }
    if (kind === 'kitten' || kind === 'fox') {
      const ear = 0.247 + sketch.ears * 0.302 + s * sketch.earTilt * 0.38
      const earX = wide * 0.665 * s
      oval(earX, 1.565, -0.066, 0.193, ear, 0.174, coat, a, 0.669)
      oval(earX, 1.587, 0.014, 0.139, ear * 0.71, 0.127, kind === 'kitten' ? pink : rim, a, 0.68)
    }
    if (kind === 'chick') oval(0.073 * s, 1.699, -0.1, 0.083, 0.186, 0.1, coat, 0.644 * s)
  }
  if (decoration === 'scarf') oval(0, 0.675, 0.249, 0.471, 0.143, 0.24, accent)
  oval(headX, headY, 0.182, wide, high, 0.534, coat, 0, 0.028, kind === 'free')
  const faceX = headX - 0.066
  const midY = headY - 0.01 + sketch.eyeY * 0.52
  const spacing = sketch.spacing * wide
  const neutral = kind === 'panda' || kind === 'puppy' || kind === 'bear' || kind === 'kitten' || kind === 'fox'
  const eyes: number[][] = []
  for (const s of [-1, 1]) {
    const ex = faceX + s * spacing
    const ey = midY + 0.078 + sketch.tilt * s * 0.53
    if (kind === 'puppy') oval(0.618 * s, 1.21, 0.17, 0.213, 0.402, 0.254, blend(coat, ink, 0.43), -0.32 * s)
    if (kind === 'fox' || kind === 'penguin')
      oval(faceX + s * 0.226, midY - 0.055, 0.532, 0.318, 0.31, 0.2, cream, 0.45 * s)
    if (neutral) oval(faceX + 0.077 * s, midY - 0.071, 0.65, 0.159, 0.119, 0.11, cream)
    if (kind === 'panda') oval(ex, ey, at(ex, ey) - 0.022, 0.148, 0.178, 0.105, dark, 0.62 * s)
    if (kind === 'frog') {
      const fx = s * 0.366 - 0.056
      oval(fx, 1.51, 0.275, 0.263, 0.279, 0.228, coat)
      oval(fx - 0.04, 1.518, 0.445, 0.19, 0.201, 0.177, white)
      eyes.push([fx - 0.06, 1.521 + sketch.tilt * s * 0.46])
    } else eyes.push([ex, ey])
    if (kind === 'kitten') {
      const x = faceX + s * 0.132
      oval(x, 1.529, at(x, 1.529) - 0.035, 0.044, 0.098, 0.073, rim, 0.197 * s)
    }
  }
  for (const patch of sketch.patches) {
    const x = faceX + (patch.x - 0.5) * wide * 1.38,
      y = 1.648 - patch.y * high
    oval(x, y, at(x, y) - 0.013, 0.04 + patch.w * 0.44, 0.046 + patch.h * 0.295, 0.047, patch.colour)
  }
  for (const s of [-1, 1]) {
    const [x, y] = eyes[s === -1 ? 0 : 1]
    const size = sketch.eyeScale
    if (
      recipe.expression === 'sleep' ||
      (recipe.expression === 'wink' && s === 1) ||
      recipe.expression === 'laugh'
    ) {
      const sign = recipe.expression === 'sleep' ? -1 : 1
      stroke(
        Array.from({ length: 13 }, (_, i) => [
          x + (i - 6) * 0.011,
          y + (0.029 - 0.049 * ((i - 6) / 6) ** 2) * sign,
        ]),
        0.018,
        ink,
      )
    } else {
      const depth = at(x, y)
      oval(x, y, depth, 0.058 * size, 0.085 * size, 0.06, ink)
      oval(x - 0.015, y + 0.033 * size, depth + 0.053, 0.019, 0.02, 0.016, white)
    }
    const cheek = faceX + wide * 0.604 * s
    const cy = midY - 0.068 + sketch.tilt * s * 0.4
    oval(cheek, cy, at(cheek, cy) - 0.048, 0.101, 0.061, 0.081, blend(pink, coat, 0.12))
  }
  if (bird) {
    oval(faceX, midY - 0.044, 0.736, 0.133, 0.072, 0.109, [255, 140, 24])
  } else {
    const frog = kind === 'frog' || kind === 'dino'
    const noseY = midY - 0.017
    const y = noseY - (frog ? -0.043 : 0.08)
    if (!frog)
      oval(faceX, noseY, at(faceX, noseY) + 0.009, 0.059, 0.04, 0.035, kind === 'bunny' ? [204, 87, 115] : ink)
    if (recipe.expression === 'laugh') {
      const depth = at(faceX, y)
      oval(faceX, y - 0.033, depth, 0.089, 0.093, 0.053, ink)
      oval(faceX, y - 0.075, depth + 0.04, 0.062, 0.036, 0.025, pink)
    } else {
      const width = (frog ? 0.172 : 0.09) * sketch.mouth
      const curve = Array.from({ length: 23 }, (_, i) => {
        const u = (i - 11) / 11
        return [faceX + width * u, y + (frog ? 0.069 * (u * u - 0.4) : -0.029 * Math.sin(abs(u) * Math.PI))]
      })
      stroke(curve, frog ? 0.016 : 0.013, ink)
    }
  }
  if (decoration === 'flower') {
    for (let i = 0; i < 5; i++) {
      const t = (2 * i * Math.PI) / 5
      oval(0.399 + 0.113 * sin(t), 1.572 + 0.113 * cos(t), 0.632, 0.087, 0.092, 0.076, accent, t)
    }
    oval(0.399, 1.572, 0.689, 0.089, 0.088, 0.079, gold)
  } else if (decoration === 'bow') {
    for (const s of [-1, 1])
      oval(0.127 * s - 0.019, 0.602, 0.538, 0.103, 0.124, 0.097, accent, (s * Math.PI) / 2, -0.22)
    oval(-0.019, 0.602, 0.614, 0.081, 0.078, 0.072, blend(accent, white, 0.18))
  } else if (decoration === 'scarf') oval(0.14, 0.597, 0.488, 0.083, 0.086, 0.069, gold)

  // Soft directional lighting, ambient occlusion at joins and a cool rim.
  const radius = ceil(w / 175)
  for (let iy = radius; iy < w - radius; iy++)
    for (let ix = radius; ix < w - radius; ix++) {
      const i = iy * w + ix,
        j = i * 4,
        d = z[i]
      if (d === -3) continue
      const dx = ((z[i - radius] - z[i + radius]) * scale) / (2 * radius)
      const dy = ((z[i + w * radius] - z[i - w * radius]) * scale) / (2 * radius)
      const nz = 1 / sqrt(1 + dx * dx + dy * dy)
      const nx = dx * nz,
        ny = dy * nz
      const key = unit((-0.53 * nx + 0.651 * ny + 0.56 * nz + 0.563) / 1.563)
      const shine = unit(-0.32 * nx + 0.371 * ny + 0.871 * nz) ** 15
      let shade = 0
      for (const k of [radius * 2, radius * 5, radius * 10]) {
        const r = k / scale
        const relative = (p: number) => unit(((z[p] - d) / r - 0.28) * 0.66)
        if (iy > k && ix > k && iy < w - k && ix < w - k)
          shade +=
            relative(i - k * w - k) * 1.21 +
            relative(i - k * w) +
            relative(i - k) * 0.44 +
            relative(i + k * w) * 0.36 +
            relative(i + k) * 0.4
      }
      const light = (0.665 + 0.367 * key + 0.062 * ny + 0.113 * (1 - nz) ** 2) * (1 - shade * 0.042)
      for (let k = 0; k < 3; k++) {
        const value = data[j + k]
        data[j + k] = Math.round(
          value * light +
            (255 - value * 0.64) * shine * 0.146 +
            (1 - nz) * (k === 2 ? 20 : 6) +
            key * (k === 0 ? 7 : 1),
        )
      }
    }
  return data
}

export function dollPicture(sketch: Sketch, recipe: Recipe) {
  const c = document.createElement('canvas')
  c.width = c.height = 420
  const g = c.getContext('2d')!
  const im = g.createImageData(420, 420)
  im.data.set(renderDoll(sketch, recipe))
  g.putImageData(im, 0, 0)
  return png(c, 94000)
}
