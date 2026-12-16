import { seeded, type Biome } from './model'

// Each scene is generated once as a still illustration. Leave the middle of
// the frame open for actors, speaking bubbles, and hand-drawn scenery.
export function illustrate(seed: number, kind: Exclude<Biome, 'valley'>, palette: string[]) {
  const [top, horizon, far, middle, ground, shade, path, trunk, flower, glow] = palette
  const random = seeded(seed)
  const num = (min: number, max: number) => Math.round(min + random() * (max - min))
  const fragments: string[] = []
  const add = (s: string) => fragments.push(s)
  function gradient(name: string, colors: string[], radial = false) {
    const tag = radial ? 'radialGradient' : 'linearGradient'
    const dir = radial ? 'cx=".28" cy=".21" r=".8"' : 'x1="0" y1="0" x2=".09" y2="1"'
    add(`<${tag} id="${name}" ${dir}>`)
    colors.forEach((color, i) => add(`<stop stop-color="${color}" offset="${i / (colors.length - 1)}"/>`))
    add(`</${tag}>`)
  }
  function oval(x: number, y: number, rx: number, ry: number, fill: string, opacity = 1) {
    add(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${opacity}"/>`)
  }
  function shape(d: string, fill: string, opacity = 1) {
    add(`<path d="${d}" fill="${fill}" opacity="${opacity}"/>`)
  }
  function stroke(d: string, color: string, w: number, opacity = 1) {
    add(
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`,
    )
  }
  function group(x: number, y: number, size = 1, angle = 0, opacity = 1) {
    add(`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})" opacity="${opacity}">`)
  }
  const close = () => add('</g>')
  const light = '#fffdf2'
  const sky =
    kind === 'reef'
      ? [horizon, top, middle, trunk]
      : kind === 'rings'
        ? [trunk, top, far, horizon]
        : [top, horizon, light]
  add('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 576" width="1280" height="720"><defs>')
  gradient('sky', sky)
  gradient('rock', [middle, far, trunk])
  gradient('grass', [horizon, ground, shade])
  gradient('cloud', [light, horizon, far], true)
  gradient('sphere', [light, glow, flower, trunk], true)
  gradient('pebble', [light, ground, middle, trunk], true)
  gradient('dusk', [horizon, path, far])
  gradient('mist', [light, top, far])
  gradient('coral', [glow, flower, trunk])
  add(
    '<radialGradient id="halo"><stop stop-color="#fffce2" stop-opacity=".86"/><stop offset="1" stop-color="#fff5dc" stop-opacity="0"/></radialGradient></defs><rect width="1024" height="576" fill="url(#sky)"/>',
  )

  function sparkle(x: number, y: number, r: number) {
    group(x, y, r / 10)
    shape('M0 -12 Q1 -1 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1 -1 0 -12Z', light)
    close()
  }
  function cloud(x: number, y: number, r: number, alpha: number) {
    group(x, y, r, 0, alpha)
    shape(
      'M-99 1 C-105 -20 -80 -39 -50 -32 C-46 -75 24 -76 34 -39 C61 -53 83 -33 84 -17 C113 -15 123 10 96 15 C29 24 -74 24 -99 1Z',
      'url(#cloud)',
    )
    stroke('M-79 -23 Q-69 -30 -56 -27 M-40 -45 Q-23 -67 0 -56', light, 5, 0.76)
    close()
  }
  function island(x: number, y: number, r: number, fall: boolean) {
    group(x, y, r)
    shape('M-99 0 Q-89 39 -60 49 L-42 82 L-21 72 L-4 111 L20 82 L41 83 L63 43 Q93 34 99 0Z', 'url(#rock)')
    shape('M-80 5 L-42 82 L-34 15 L-5 110 L6 14 L38 82 L60 0Z', trunk, 0.2)
    oval(0, -1, 102, 26, shade)
    oval(0, -8, 104, 26, 'url(#grass)')
    stroke('M-96 -12 Q-63 -43 45 -28', light, 4, 0.77)
    for (const a of [-67, -44, 56]) {
      const height = num(25, 57)
      stroke(`M${a} -14 v-${height}`, trunk, 5)
      oval(a, -height - 14, 19, height * 0.64, 'url(#pebble)')
    }
    if (fall) {
      oval(6, 4, 27, 8, top)
      shape('M-12 3 Q-6 34 -9 130 L-3 120 L1 170 L8 102 L18 142 L23 10Z', 'url(#mist)', 0.84)
      stroke('M-1 12 V98 M12 29 V64', light, 3, 0.8)
      cloud(0, 147, 0.45, 0.7)
    } else {
      shape('M-23 -52 H21 V-6 Q0 0 -23 -6Z', light)
      shape('M-31 -46 L-5 -80 L29 -46Z', flower)
      oval(-2, -26, 6, 7, far)
      stroke('M8 -65 v-26', trunk, 3)
      shape('M9 -91 l22 6 l-22 6Z', glow)
    }
    close()
  }
  function starPlanet(x: number, y: number, r: number) {
    group(x, y, r, num(-28, -12))
    oval(0, 0, 178, 174, 'url(#halo)', 0.4)
    oval(0, 0, 88, 88, 'url(#sphere)')
    stroke('M-59 -45 Q-26 -77 22 -65', light, 6, 0.44)
    stroke('M-78 -2 Q0 25 77 -2', light, 11, 0.2)
    stroke('M-84 -24 C-210 -9 -215 39 0 38 C215 39 210 -9 84 -24', path, 10, 0.96)
    stroke('M-93 -24 C-225 -8 -214 48 0 47 C214 48 225 -8 93 -24', light, 2.1, 0.94)
    oval(137, 31, 10, 10, 'url(#pebble)')
    close()
  }
  function coral(x: number, y: number, r: number, angle: number) {
    group(x, y, r, angle)
    for (const [d, w] of [
      ['M0 4 Q10 -64 -7 -117', 19],
      ['M3 -40 Q-53 -44 -40 -101', 14],
      ['M2 -70 Q42 -72 39 -126', 14],
      ['M-42 -72 Q-68 -72 -73 -104 M-7 -100 Q-22 -127 -9 -143 M37 -95 Q67 -99 63 -132', 11],
    ] as const) {
      stroke(d, 'url(#coral)', w)
      stroke(d, light, 2, 0.34)
    }
    close()
  }
  if (kind === 'isles') {
    const x = num(398, 619)
    oval(x, 118, 190, 190, 'url(#halo)')
    oval(x, 118, 54, 54, light)
    for (let i = 0; i < 10; i++) cloud(num(0, 1024), num(50, 340), num(21, 87) / 100, 0.6)
    island(num(90, 165), num(146, 197), num(76, 99) / 100, random() > 0.4)
    island(num(747, 923), num(112, 170), num(83, 119) / 100, true)
    island(num(375, 645), num(172, 260), num(33, 56) / 100, false)
    for (let i = 0; i < 7; i++) cloud(i * 180, num(320, 370), 1.3, 0.81)
    shape('M0 401 C250 275 600 425 1024 341 V576 H0Z', 'url(#mist)')
    for (let i = 0; i < 6; i++) cloud(i * 220, num(426, 510), 1.8, 0.63)
    shape('M-40 543 C56 280 919 290 1080 503 L1110 632 L-40 672Z', 'url(#rock)')
    oval(512, 464, 532, 122, shade)
    oval(512, 445, 530, 123, 'url(#grass)')
    for (let i = 0; i < 80; i++) {
      const x = num(80, 944),
        y = num(380, 516)
      oval(x, y, num(2, 10), 2, light, 0.26)
    }
    cloud(57, 517, 1.3, 0.92)
    cloud(972, 535, 1.73, 0.98)
  } else if (kind === 'rings') {
    for (let i = 0; i < 174; i++) {
      const x = num(0, 1024),
        y = num(0, 339)
      if (i % 9 === 0) sparkle(x, y, num(4, 10))
      else oval(x, y, 1.2, 1.2, light, num(35, 95) / 100)
    }
    for (let i = 0; i < 3; i++) {
      const x = num(60, 894),
        y = num(34, 239)
      stroke(`M${x} ${y} l81 -42`, light, 2, 0.38)
      sparkle(x, y, 7)
    }
    const left = random() < 0.5
    starPlanet(left ? 213 : 811, num(117, 182), num(87, 125) / 100)
    oval(left ? 740 : 275, num(65, 125), 35, 35, 'url(#pebble)')
    const moon = num(398, 585)
    oval(moon, 259, 143, 143, 'url(#halo)')
    oval(moon, 259, 53, 53, 'url(#cloud)')
    for (let layer = 0; layer < 3; layer++) {
      const y = 300 + layer * 38
      const offset = num(-54, 44)
      shape(
        `M0 ${y + offset} Q204 ${y - 64} 450 ${y + 13} T1024 ${y - 26} V600 H0Z`,
        [far, middle, 'url(#dusk)'][layer],
      )
    }
    for (let i = 0; i < 18; i++) {
      const x = num(0, 1024),
        y = num(400, 579),
        w = num(8, 59)
      oval(x, y, w, w * 0.23, light, 0.21)
      oval(x, y - 4, w, w * 0.23, trunk, 0.17)
    }
    for (let i = 0; i < 14; i++) {
      const x = i % 2 ? num(914, 1014) : num(0, 109),
        y = num(407, 580)
      group(x, y, num(30, 126) / 100, num(-29, 29))
      shape('M-16 0 L-19 -78 L-3 -115 L22 -84 L16 2Z', 'url(#pebble)')
      shape('M-3 -115 L4 -83 L-3 -6 L-17 -77Z', light, 0.5)
      close()
    }
  } else {
    const sun = num(284, 752)
    oval(sun, 6, 350, 281, 'url(#halo)')
    for (let i = 0; i < 13; i++) {
      const a = num(-230, 230)
      shape(`M${sun + a} 0 h${num(6, 59)} L${sun + a * 2 + 49} 455 L${sun + a * 2 - 70} 412Z`, light, 0.07)
    }
    for (let i = 0; i < 63; i++) {
      const x = num(0, 1024),
        y = num(2, 42)
      oval(x, y, num(12, 70), num(1, 5), light, 0.29)
    }
    for (let i = 0; i < 23; i++) {
      const x = num(-20, 1070),
        y = num(302, 440),
        w = num(39, 111)
      oval(x, y + 79, w, num(44, 169), trunk, 0.35)
    }
    for (let i = 0; i < 9; i++) {
      const x = num(10, 1000)
      group(x, num(110, 270), num(23, 62) / 100, 0, 0.44)
      shape('M-34 0 Q-3 -32 25 -5 L47 -19 L46 15 L25 5 Q-4 26 -34 0Z', trunk)
      close()
    }
    shape('M0 323 C270 413 708 249 1024 378 V576 H0Z', 'url(#grass)')
    shape('M0 430 C320 460 680 300 1024 442 V600 H0Z', 'url(#dusk)')
    for (let i = 0; i < 107; i++) {
      oval(num(1, 1024), num(418, 576), num(1, 8), 1.8, light, 0.39)
    }
    for (let i = 0; i < 32; i++) {
      const x = i % 2 ? num(877, 1020) : num(4, 143)
      group(x, num(399, 576), num(40, 160) / 100, num(-32, 32))
      shape('M0 4 C-47 -52 29 -101 -7 -192 C58 -113 -14 -76 19 0Z', 'url(#grass)')
      close()
    }
    coral(133, 414, 1, -14)
    coral(900, 370, 0.73, 9)
    coral(977, 506, 1.48, 18)
    coral(46, 563, 1.4, 4)
    for (let i = 0; i < 24; i++) {
      const x = i % 2 ? num(846, 1088) : num(-10, 188),
        y = num(451, 603),
        w = num(17, 64)
      oval(x, y, w, w * 0.64, 'url(#pebble)')
    }
    for (let i = 0; i < 29; i++) {
      const x = num(25, 999),
        y = num(40, 411),
        w = num(3, 14)
      oval(x, y, w, w, light, 0.15)
      stroke(`M${x - w} ${y} a${w} ${w} 0 0 1 ${w} -${w}`, light, 1.6, 0.59)
    }
  }
  add('</svg>')
  return fragments.join('')
}
