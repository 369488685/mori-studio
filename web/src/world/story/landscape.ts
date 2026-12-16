import { seeded, type Biome } from './model'
import { illustrate } from './realms'

// Small self-contained SVG sets. No external resources or user strings go
// into the drawing. The biome and seed reproduce this planet in a saved book.
const colors = [
  ['6ACFF2', 'FDECB8', '77B6CC', '5CB896', 'A8DE63', '55AF67', 'FED498', '347964', 'FF6969', 'FFEF94'],
  ['FF9089', 'FFE6A2', 'E7958D', 'EDAD8D', 'FFD577', 'EE9868', 'FFE29B', '9D4C61', 'F24D71', 'FFE3B3'],
  ['3B3995', 'BD96EC', '7869CB', '6457A7', '8B8BE4', '6155AF', 'DBB5FE', '393378', 'ED87D8', 'F9D565'],
  ['88DAF1', 'EEFCEF', '85BCD6', '79BCD0', 'F8FEFF', 'A9D9F3', 'C5EAFF', '338992', 'EC7283', 'FFFFFE'],
  ['FFA7D2', 'FFE6E9', 'E5A5DC', 'C991DB', 'F7A7C4', 'EC759A', 'FFE1AB', '915483', 'AC73DE', 'FFED9D'],
  ['0D6E8F', '88E4D8', '5BAECE', '338CA5', '86DFB7', '3ABA9B', 'B4F2DE', '2B7183', 'FF9B8A', 'D9FF8C'],
]
const cache = new Map<string, string>()
export const planetNames = ['青柠谷', '杏子山', '紫夜星', '雪松湾', '桃子岛', '薄荷湖']
export function planetName(seed: number) {
  return planetNames[seed % colors.length]
}
export function planet(seed: number, biome: Biome = 'valley') {
  const key = biome + '-' + seed
  const saved = cache.get(key)
  if (saved) return saved
  const drawing =
    biome === 'valley'
      ? valley(seed)
      : illustrate(
          seed,
          biome,
          colors[seed % colors.length].map(c => '#' + c),
        )
  const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(drawing)
  if (cache.size >= 38) cache.delete(cache.keys().next().value!)
  cache.set(key, uri)
  return uri
}
function valley(seed: number) {
  const type = seed % colors.length
  const [top, horizon, far, middle, ground, shade, path, trunk, flower, glow] = colors[type].map(c => '#' + c)
  const random = seeded(seed)
  const num = (low: number, high: number) => Math.round(low + random() * (high - low))
  const night = type === 2 || type === 5
  const snow = type === 3
  const bank = num(281, 345)
  const parts: string[] = []
  function add(s: string) {
    parts.push(s)
  }
  const oval = (x: number, y: number, rx: number, ry: number, color: string, opacity = 1) =>
    add(
      '<ellipse cx="' +
        x +
        '" cy="' +
        y +
        '" rx="' +
        rx +
        '" ry="' +
        ry +
        '" fill="' +
        color +
        '" opacity="' +
        opacity +
        '"/>',
    )
  const curve = (d: string, c: string) => add('<path d="' + d + '" fill="' + c + '"/>')
  const pen = (d: string, c: string, w: number) =>
    add('<path d="' + d + '" stroke="' + c + '" stroke-width="' + w + '" fill="none" stroke-linecap="round"/>')
  const blend = (name: string, from: string, to: string) =>
    '<linearGradient id="' +
    name +
    '" x2="0" y2="1"><stop stop-color="' +
    from +
    '"/><stop offset="1" stop-color="' +
    to +
    '"/></linearGradient>'
  add(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 576" width="1280" height="720"><defs>' +
      blend('sky', top, horizon) +
      blend('lawn', ground, shade) +
      blend('path', horizon, path) +
      blend('water', horizon, top) +
      blend('leaf', ground, trunk) +
      blend('branch', middle, trunk) +
      '<radialGradient id="sun"><stop stop-color="' +
      glow +
      '"/><stop offset="1" stop-color="' +
      glow +
      '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="puff" cx=".31" cy=".24" r=".78"><stop stop-color="' +
      horizon +
      '"/><stop offset=".5" stop-color="' +
      ground +
      '"/><stop offset="1" stop-color="' +
      shade +
      '"/></radialGradient>' +
      '<radialGradient id="blossom" cx=".26" cy=".2" r=".77"><stop stop-color="' +
      horizon +
      '"/><stop offset="1" stop-color="' +
      flower +
      '"/></radialGradient></defs><rect width="1024" height="576" fill="url(#sky)"/>',
  )
  const sun = num(240, 799),
    height = num(78, 177),
    radius = num(33, 68)
  oval(sun, height, radius * 3.2, radius * 3.2, 'url(#sun)', 0.67)
  oval(sun, height, radius, radius, night ? '#FFF4D7' : '#FFF7BC')
  if (night) {
    for (let i = 0; i < 95; i++) {
      const x = num(0, 1024),
        y = num(8, 280)
      if (i % 10 === 0) curve(`M${x} ${y - 7} q0 7 6 7 q-6 0 -6 7 q0 -7 -6 -7 q6 0 6 -7`, '#ffffff')
      else oval(x, y, num(1, 2), 1.5, '#FFFAEF', 0.73)
    }
  } else {
    for (let i = 0; i < 7; i++) {
      const x = num(35, 980),
        y = num(48, 217),
        r = num(12, 29)
      add('<g opacity=".68">')
      oval(x, y, r * 2.1, r * 0.59, 'white')
      oval(x - r * 0.65, y - r * 0.42, r, r * 0.73, 'white')
      oval(x + r * 0.23, y - r * 0.51, r * 0.91, r, 'white')
      oval(x + r, y, r * 1.24, r * 0.61, 'white')
      add('</g>')
    }
  }
  for (let i = -1; i < 10; i++) {
    const center = i * 135 + num(-20, 34),
      y = num(136, 264),
      half = num(71, 162)
    const x = center - half
    curve(
      `M${x} 357 Q${center - 22} ${y - 34} ${center} ${y} Q${center + 30} ${y - 7} ${center + half} 357Z`,
      far,
    )
    if (snow || seed % 3 === 1)
      curve(
        `M${center - 36} ${y + 22} Q${center - 14} ${y - 22} ${center} ${y} Q${center + 15} ${y - 5} ${center + 26} ${y + 25} L${center + 4} ${y + 18} l-16 12 -10 -11Z`,
        horizon,
      )
  }
  for (let i = 0; i < 15; i++) oval(79 * i, bank + 19, num(65, 190), num(39, 95), middle)
  add(`<rect y="${bank}" width="1024" height="${575 - bank + 1}" fill="url(#water)"/>`)
  for (let i = 0; i < 44; i++) {
    const y = num(bank + 6, bank + 65)
    oval(num(0, 1024), y, num(5, 35), 1.9, 'white', 0.42)
  }
  const gap = num(230, 740)
  curve(`M0 ${bank - 12} Q${gap} ${bank + 135} 1024 ${bank - 13} V576 H0Z`, 'url(#lawn)')
  if (random() > 0.35) {
    const x = num(425, 735),
      trail = num(309, 713)
    curve(
      `M${x} ${bank + 56} C${x + 129} ${bank + 118} ${trail - 194} 479 ${trail - 136} 576 H${trail + 142} C${trail - 37} 479 ${x + 188} ${bank + 118} ${x + 14} ${bank + 56}Z`,
      'url(#path)',
    )
  }
  function tree(x: number, y: number, k: number, round: boolean) {
    add(`<g transform="translate(${x} ${y}) scale(${k})">`)
    oval(0, 0, 38, 8, trunk, 0.33)
    pen('M0 0 Q5 -47 -2 -90', trunk, 13)
    if (round) {
      pen('M1 -53 q16 -7 22 -23', trunk, 6)
      oval(1, -95, 47, 62, 'url(#puff)')
      oval(-26, -82, 29, 28, 'url(#puff)')
      oval(27, -78, 27, 36, 'url(#puff)')
      for (let j = 0; j < 5; j++) oval(num(-32, 32), num(-116, -72), 6, 7, flower)
    } else {
      for (let j = 0; j < 3; j++) {
        const z = -30 - 33 * j,
          w = 46 - 8 * j
        curve(
          `M${-w} ${z} q${w} 23 ${w * 2} 0 Q0 ${z - 145} ${-w} ${z}Z`,
          snow && j % 2 === 0 ? 'url(#puff)' : 'url(#leaf)',
        )
      }
    }
    add('</g>')
  }
  const round = random() > 0.5 && !snow
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < 7; i++) {
      const x = side ? 1024 - num(0, 231) : num(0, 231)
      tree(x, bank + num(24, 65), num(26, 81) / 100, round)
    }
    tree(side ? num(916, 1020) : num(4, 124), bank + num(72, 133), num(121, 185) / 100, round)
  }
  for (let i = 0; i < 100; i++) {
    const x = num(0, 1024),
      y = num(bank + 77, 580)
    if (x > 188 && x < 837 && y < 510) continue
    oval(x, y, num(2, 11), num(1, 3), horizon, 0.3)
  }
  for (let i = 0; i < 23; i++) {
    const x = i % 2 === 0 ? num(-5, 192) : num(848, 1038),
      y = num(424, 589),
      r = num(4, 15)
    if (random() < 0.45) oval(x, y, r * 2, r * 1.7, 'url(#puff)')
    else {
      pen(`M${x} ${y} q-3 -9 2 ${-2 * r}`, trunk, 3)
      for (let j = 0; j < 5; j++)
        oval(
          x + 2 + r * Math.cos(1.257 * j),
          y - 2 * r + r * Math.sin(1.257 * j),
          r * 0.8,
          r * 0.8,
          'url(#blossom)',
        )
      oval(x + 2, y - 2 * r, r * 0.69, r * 0.69, glow)
    }
  }
  add('</svg>')
  return parts.join('')
}
