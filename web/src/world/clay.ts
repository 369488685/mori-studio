/** Local relief rendering. A padded silhouette closes small gaps; a distance
 * transform gives separate normals for the body and raised painted strokes. */
export const looks = {
  paper: '保留原画',
  clay: '奶油黏土',
  mint: '薄荷绿',
  sunny: '杏子黄',
  berry: '樱花粉',
  sky: '天空蓝',
}
export type Look = keyof typeof looks
export const tints = {
  clay: [255, 219, 153],
  mint: [114, 223, 180],
  sunny: [255, 181, 73],
  berry: [255, 152, 189],
  sky: [118, 190, 251],
}
export type Drawing = {
  name: string
  image: string
  original: string
  look: Look | 'doll'
  doll?: import('./doll').Recipe | null
}
const canvas = (w: number, h = w) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
export function png(c: HTMLCanvasElement, limit: number) {
  let result = c.toDataURL('image/png')
  let scale = 1
  while (result.length > limit && scale > 0.2) {
    scale *= 0.84
    const small = canvas(Math.round(c.width * scale), Math.round(c.height * scale))
    const ctx = small.getContext('2d')!
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(c, 0, 0, small.width, small.height)
    result = small.toDataURL()
  }
  return result
}
export async function loadInk(url: string) {
  const img = new Image()
  img.src = url
  await img.decode()
  return img
}
export function crop(c: HTMLCanvasElement) {
  const w = c.width,
    h = c.height,
    data = c.getContext('2d')!.getImageData(0, 0, w, h).data
  let x0 = w,
    y0 = h,
    x1 = -1,
    y1 = -1
  for (let i = 0; i < w * h; i++) {
    if (data[4 * i + 3] < 16) continue
    const x = i % w,
      y = Math.floor(i / w)
    x0 = Math.min(x, x0)
    x1 = Math.max(x, x1)
    y0 = Math.min(y, y0)
    y1 = Math.max(y, y1)
  }
  if (x1 < x0) return null
  const sw = x1 - x0 + 1,
    sh = y1 - y0 + 1
  const r = 300 / Math.max(sw, sh)
  const out = canvas(336)
  const ctx = out.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(c, x0, y0, sw, sh, (336 - sw * r) / 2, (336 - sh * r) / 2, sw * r, sh * r)
  return png(out, 179000)
}
function transform(mask: Uint8Array, w: number, invert = false) {
  const d = Float32Array.from(mask, b => (Boolean(b) !== invert ? 2 * w : 0))
  const n = d.length
  for (let i = w + 1; i < n - w - 1; i++)
    if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.414, d[i - w + 1] + 1.414)
  for (let i = n - w - 2; i > w; i--)
    if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.414, d[i + w - 1] + 1.414)
  return d
}
function smooth(d: Float32Array, w: number, r: number) {
  let src = d
  for (const stride of [1, w]) {
    const next = new Float32Array(d.length)
    for (let j = 0; j < w; j++) {
      let total = 0
      const base = stride === w ? j : j * w
      for (let i = -r; i < w; i++) {
        if (i + r < w) total += src[base + (i + r) * stride]
        if (i > r) total -= src[base + (i - r - 1) * stride]
        if (i >= 0) next[base + i * stride] = total / (2 * r + 1)
      }
    }
    src = next
  }
  return src
}
const clamp = (x: number) => Math.min(1, Math.max(0, x))
export function relief(ink: HTMLImageElement, oldSticker = false) {
  const w = 336,
    n = w * w,
    c = canvas(w)
  const ctx = c.getContext('2d')!
  ctx.drawImage(ink, 0, 0, w, w)
  const raw = ctx.getImageData(0, 0, w, w).data
  const mask = new Uint8Array(n)
  for (let i = 0; i < n; i++) {
    const j = i * 4
    if (oldSticker && Math.min(raw[j], raw[j + 1], raw[j + 2]) > 232) continue
    if (raw[j + 3] > 85) mask[i] = 1
  }
  if (!mask.includes(1)) return () => ink.src
  const toInk = transform(mask, w, true)
  const exterior = new Uint8Array(n)
  const stack = new Int32Array(n)
  // Flood from outside the enlarged strokes so slight gaps do not leak.
  let tail = 0
  function visit(i: number) {
    if (i >= 0 && i < n && !exterior[i] && toInk[i] > 8) {
      exterior[i] = 1
      stack[tail++] = i
    }
  }
  visit(0)
  for (let a = 0; a < tail; a++) {
    const i = stack[a]
    visit(i - 1)
    visit(i + 1)
    visit(i - w)
    visit(i + w)
  }
  const inner = transform(exterior, w, true)
  const solid = Uint8Array.from(inner, (v, i) => (v >= 5 || mask[i] ? 1 : 0))
  const depth = transform(solid, w)
  const m = depth.reduce((a, b) => Math.max(a, b), 1)
  const coarse = smooth(smooth(depth, w, 16), w, 17)
  const fine = smooth(smooth(depth, w, 3), w, 3)
  const body = Float32Array.from(fine, (v, i) => {
    const mix = clamp(v / 16) * 0.92
    return v * (1 - mix) + coarse[i] * mix
  })
  const stroke = smooth(transform(mask, w), w, 2)
  const colors = new Map<Look, string>()
  return (style: Look) => {
    if (style === 'paper' && ink.src.length < 94000) return ink.src
    const cached = colors.get(style)
    if (cached) return cached
    const out = canvas(w),
      g = out.getContext('2d')!
    if (style === 'paper') {
      g.drawImage(ink, 0, 0, w, w)
      return png(out, 94000)
    }
    const tint = tints[style],
      image = g.createImageData(w, w),
      data = image.data
    for (let i = w + 1; i < n - w - 1; i++) {
      if (!solid[i]) continue
      const j = i * 4,
        u = (i % w) / w,
        v = i / n
      const edge = clamp(inner[i] - 4.5)
      const inkLevel = mask[i] ? raw[j + 3] / 255 : 0
      const raised = clamp(stroke[i] / 4)
      const h = body[i] / m
      const curve = 1.04 / Math.sqrt(0.24 + h)
      const dx = (body[i + 1] - body[i - 1]) * 0.5 * curve + (stroke[i + 1] - stroke[i - 1]) * 0.49
      const dy = (body[i + w] - body[i - w]) * 0.5 * curve + (stroke[i + w] - stroke[i - w]) * 0.49
      const length = Math.sqrt(1 + dx * dx + dy * dy)
      const sun = (0.49 * dx + 0.67 * dy + 0.56) / length
      const ambient = (1 - v) * 0.085 + (1 - u) * 0.045
      const rim = (1 - 1 / length) ** 2
      const ao = clamp(toInk[i] / 9)
      const bright =
        0.712 +
        0.247 * sun +
        ambient +
        Math.sqrt(h) * 0.12 +
        0.136 * rim +
        0.065 * raised -
        0.062 * (1 - ao) * (1 - inkLevel)
      const spec = Math.pow(clamp((0.3 * dx + 0.43 * dy + 0.86) / length), 11) * 0.22
      const darkInk = Math.max(raw[j], raw[j + 1], raw[j + 2]) < 120
      for (let k = 0; k < 3; k++) {
        const lit = tint[k] * (1.06 - v * 0.1) + 16 * (1 - u)
        const base = darkInk ? raw[j + k] * 0.82 + tint[k] * 0.14 : raw[j + k]
        // Keep expression strokes, soften the heavy outer line.
        const opacity = inkLevel * (0.47 + 0.53 * clamp((depth[i] - 3) / 9))
        const original = base * opacity + lit * (1 - opacity)
        data[j + k] = original * bright + (255 - original * 0.63) * spec + (k === 2 ? 14 : 3) * rim
      }
      data[j + 3] = 255 * edge
    }
    g.putImageData(image, 0, 0)
    const result = png(out, 94000)
    colors.set(style, result)
    return result
  }
}
