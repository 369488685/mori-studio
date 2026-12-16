import { bound, type Finale, type Point } from './model'

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (p: number) => p * p * (3 - 2 * p)
const unit = (n: number) => bound(n, 0, 1)
export const finaleLength = (f: Finale) => (f.action === 'home' ? 3.9 : f.action === 'still' ? 1.8 : 3.2)

/** Normalized, deterministic blocking. Actors start where the player actually
 * left them. They meet, then move as a pair, always on the correct side. */
export function endingFrame(
  f: Finale,
  elapsed: number,
  hero: Point,
  buddy: Point | undefined,
  heroSize: number,
  size: number,
) {
  const p = unit(elapsed / finaleLength(f))
  const gather = unit(p / 0.28),
    progress = unit((p - 0.28) / 0.68)
  const t = smooth(progress)
  const right = (buddy?.x ?? hero.x + 1) >= hero.x ? 1 : -1
  const mid = buddy ? (hero.x + buddy.x) * 0.5 : hero.x
  const center = bound(mid, 23, 77),
    towards = center >= 50 ? -1 : 1
  const home = f.action === 'home'
  const targetX = home ? 50 + towards * 24 : f.action === 'walk' ? 50 + towards * 27 : 50
  const walking = home || f.action === 'walk'
  const wave = Math.sin(progress * Math.PI)
  const hop = Math.sin(progress * Math.PI * 6)
  const stride = walking ? Math.sin(progress * Math.PI * 10) : 0
  const gap = buddy ? bound((heroSize + size) * 0.425, 8.5, 24) : 0
  const linked = !!buddy && gather > 0.95 && walking
  const draw = (from: Point, side: number, width: number) => {
    let x = mix(center, targetX, t) + (side * gap) / 2
    let y = mix(74, home ? 72 : 74, t) - (width - 14) * 0.57
    let angle = 0
    switch (f.action) {
      case 'home':
      case 'walk':
        angle = stride * 6
        y -= Math.abs(stride) * 2
        break
      case 'dance':
        x += hop * wave * 4.5
        angle = hop * 18
        y -= Math.abs(hop) * 6
        break
      case 'spin':
        angle = t * 360 * (side || 1)
        y -= wave * 9
        break
      case 'jump':
        y -= Math.abs(Math.sin(progress * Math.PI * 3)) * 20
        angle = hop * 7
        break
      case 'glide':
        y -= t * 43
        x += 12 * wave
        angle = wave * 12
        break
      case 'hug':
        x -= side * gap * 0.215 * t
        angle = -side * 12 * t
        break
      case 'sleep':
        angle = 22 * t
        y += 3 * t
        break
      case 'still':
        if (!buddy) {
          x = from.x
          y = from.y
        }
    }
    const intro = smooth(gather)
    return {
      x: mix(from.x, x, intro),
      y: mix(from.y, y, intro) - Math.sin(gather * Math.PI) * 3,
      angle,
      lean: 0,
      pose: f.action === 'sleep' && p > 0.65 ? ('sleep' as const) : ('walk' as const),
      index: 0,
      line: '',
    }
  }
  return {
    p,
    hero: draw(hero, buddy ? -right : 0, heroSize),
    friend: buddy && draw(buddy, right, size),
    house: home ? { x: targetX, y: 50, fade: smooth(unit(p / 0.35)) } : null,
    linked,
    hearts: !!buddy && ((p > 0.34 && (walking || f.action === 'hug')) || p > 0.72),
  }
}
