import {
  bound,
  duration,
  seeded,
  type Point,
  type Piece,
  type Scene,
  type Beat,
  type Magic,
  type Sky,
} from './model'

import { endingFrame, finaleLength } from './finale'

export type Moving = Piece & { vx: number; vy: number; origin: Point; since: number; template: string }
export type Outcome = 'playing' | 'ending' | 'won' | 'lost'
export type PoseFrame = Point & { angle: number; lean: number; line: string; index: number; pose: Beat['pose'] }
type Event = { kind: 'prize' | 'danger' | 'talk'; at: number; id: string; line: string; x: number; y: number }
const radians = Math.PI
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, (a.y - b.y) * 0.5625)

// A drawn path is sampled at equal travel distances by the editor.
export function onPath(start: Point, b: Beat, p: number): Point {
  const length = b.path?.length || 0
  const travel = bound(p, 0, 1) * (length + 1)
  const index = Math.min(Math.floor(travel), length)
  const a = index ? b.path![index - 1] : start
  const z = index < length ? b.path![index] : b
  const fraction = travel - index
  return { x: a.x + (z.x - a.x) * fraction, y: a.y + (z.y - a.y) * fraction }
}

export function anchor(s: Scene, i: number): Point {
  const actor = s.steps[i].actor || ''
  for (let j = i - 1; j >= 0; j--) {
    const b = s.steps[j]
    if ((b.actor || '') === actor) return { x: b.x, y: b.y }
  }
  const p = s.objects.find(o => o.id === actor) || s.start
  return { x: p.x, y: p.y }
}
export function castPose(s: Scene, actor: string, time: number) {
  const current = sample(s, time)
  if ((s.steps[current.index].actor || '') === actor) return current
  for (let i = current.index - 1; i >= 0; i--) {
    const b = s.steps[i]
    if ((b.actor || '') === actor)
      return { ...b, index: i, angle: b.pose === 'sleep' ? 23 : 0, lean: 0, line: '' }
  }
  const p = s.objects.find(o => o.id === actor) || s.start
  return { x: p.x, y: p.y, pose: 'walk' as const, index: -1, angle: 0, lean: 0, line: '' }
}
// Sample a child's sequence at any time. The editor, player and scrubber share the same path.
export function sample(s: Scene, time: number): PoseFrame {
  let rest = Math.max(0, time)
  for (let i = 0; i < s.steps.length; i++) {
    const b = s.steps[i]
    if (rest <= b.duration || i === s.steps.length - 1) {
      const p = bound(rest / b.duration, 0, 1),
        t = p * p * (3 - 2 * p),
        wave = Math.sin(radians * p)
      const cycle = Math.sin(radians * p * 6)
      const point = onPath(anchor(s, i), b, t)
      let angle = 0,
        lean = 0
      switch (b.pose) {
        case 'walk':
          point.y -= Math.abs(cycle) * 2
          angle = cycle * 6
          break
        case 'glide':
          point.y -= wave * (b.path?.length ? 0 : 14)
          angle = wave * (b.x < anchor(s, i).x ? -16 : 16)
          break
        case 'dance':
          point.x += wave * cycle * 4
          point.y -= Math.abs(cycle) * 5
          angle = cycle * 16
          break
        case 'jump':
          point.y -= 4 * p * (1 - p) * (b.path?.length ? 6 : 26)
          lean = -0.08 * wave
          break
        case 'spin':
          angle = t * 360
          point.y -= wave * 7
          break
        case 'sleep':
          angle = 23 * t
          lean = 0.05 * cycle
          break
      }
      point.x = bound(point.x, 5, 95)
      point.y = bound(point.y, 11, 90)
      return { ...point, angle, lean, pose: b.pose, line: b.line, index: i }
    }
    rest -= b.duration
  }
  throw Error('动画需要一个动作')
}
function moving(o: Piece, at = 0): Moving {
  return { ...o, template: o.id, origin: { x: o.x, y: o.y }, since: at, vx: 0, vy: 0 }
}
export function roam(o: Moving, time: number) {
  const t = time - o.since
  const { x, y } = o.origin
  if (o.move === 'drift')
    return { x: bound(x + 8 * Math.sin(t * 1.35), 4, 96), y: bound(y + 4 * Math.sin(t * 2), 6, 94) }
  if (o.move === 'bob') return { x, y: bound(y + Math.sin(t * 2.1) * 3, 6, 94) }
  if (o.move === 'patrol') return { x: bound(x + Math.sin(t * 0.85) * 23, 4, 96), y }
  return { x, y }
}
export function essential(s: Scene) {
  if (s.mode === 'movie' || s.mode === 'explore') return ''
  if (s.mode === 'dodge') return s.objects.some(o => o.role === 'danger') ? '' : '需要至少一个障碍'
  return s.objects.some(o => o.role === 'prize') ? '' : '需要至少一个宝物'
}
const tint = (s: Scene) => (s.mode === 'dodge' ? 'danger' : 'prize')
/** All positions are screen percentages, simulation runs in a 16:9 plane.
 * Fixed substeps prevent missed contacts on slower phones or after stutters.
 * No changes to the persistent scene are made during a performance. */
export class Director {
  time = 0
  score = 0
  status: Outcome = 'playing'
  hp: number
  invincible = 0
  hero: Point
  aim: Point | null = null
  input = { x: 0, y: 0 }
  bodies: Moving[] = []
  readonly random: () => number
  readonly length: number
  private prizes: Piece[]
  private hazards: Piece[]
  private spawnAt = 0
  private count = 0
  private recovered = 0
  private spares = 0
  private touching = new Set<string>()
  sky: Sky
  altered = 1
  slowUntil = 0
  protection = 0
  rainbow = 0
  passage = ''
  speech = ''
  spokenUntil = 0
  activated: { id: string; at: number }[] = []
  private lastBeat = 0
  private elapsed = 0
  log: Event[] = []
  bag: Set<string>
  constructor(
    public s: Scene,
    readonly initialBag: readonly string[] = [],
  ) {
    this.bag = new Set(initialBag)
    this.hero = { ...s.start }
    this.hp = s.lives
    this.sky = s.weather
    this.random = seeded(s.seed)
    this.length = s.mode === 'movie' ? duration(s) : s.seconds
    this.prizes = s.objects.filter(o => o.role === 'prize')
    this.hazards = s.objects.filter(o => o.role === 'danger')
    this.bodies = s.objects
      .filter(
        o =>
          s.mode === 'movie' ||
          s.mode === 'find' ||
          s.mode === 'explore' ||
          o.role === 'decoration' ||
          o.role === 'friend',
      )
      .map(o => moving(o))
    if (s.mode === 'find') this.spares = Math.max(0, s.target - this.prizes.length)
    if (s.mode === 'catch') {
      this.hero.y = 79
      this.drop()
    }
    if (s.mode === 'dodge') {
      this.invincible = 1.25
      this.drop()
    }
  }
  private cast(when: Magic['when'], n = 0, item?: Moving) {
    for (const m of this.s.magic || []) {
      if (!m.enabled || m.when !== when || (m.object && m.object !== item?.template)) continue
      if ((when === 'score' || when === 'time' || when === 'beat') && m.n !== n) continue
      const need = m.need?.trim()
      if (need && !this.bag.has(need)) {
        if (when !== 'begin') {
          this.speech = '先找到「' + need + '」吧'
          this.spokenUntil = this.time + 2.5
        }
        continue
      }
      this.activated = [{ id: m.id, at: this.time }, ...this.activated].slice(0, 30)
      switch (m.then) {
        case 'gift': {
          const name = m.gift?.trim()
          if (name) {
            this.bag.add(name)
            this.speech = '得到了「' + name + '」！'
            this.spokenUntil = this.time + 2.5
          }
          break
        }
        case 'say':
          this.speech = m.line
          this.spokenUntil = this.time + 3
          break
        case 'weather':
          this.sky = m.sky
          break
        case 'rainbow':
          this.rainbow = this.time + 3
          break
        case 'grow':
          this.altered = Math.min(1.7, this.altered + 0.22)
          break
        case 'shrink':
          this.altered = Math.max(0.54, this.altered - 0.21)
          break
        case 'heal':
          this.hp = Math.min(9, this.hp + 1)
          break
        case 'slow':
          this.slowUntil = this.time + 4
          break
        case 'shield':
          this.protection = this.time + 4
          this.invincible = 4
          break
        case 'portal':
        case 'finish':
          this.passage = m.then === 'finish' ? 'end' : m.to || 'end'
          this.complete()
          return
      }
    }
  }
  endingTime = 0
  get running() {
    return this.status === 'playing' || this.status === 'ending'
  }
  private complete() {
    if (this.status !== 'playing') return
    this.aim = null
    this.input = { x: 0, y: 0 }
    this.status = this.s.finale ? 'ending' : 'won'
  }
  previewEnding() {
    if (this.s.finale) this.complete()
  }
  skipEnding() {
    if (this.status === 'ending' && this.s.finale) {
      this.endingTime = finaleLength(this.s.finale)
      this.status = 'won'
    }
  }
  get ending() {
    const f = this.s.finale
    if (!f || (this.status !== 'ending' && this.status !== 'won')) return
    const o = this.bodies.find(o => o.id === f.friend)
    const movie = this.s.mode === 'movie'
    const hero = movie ? castPose(this.s, '', this.time) : this.hero
    const friend =
      o && movie && this.s.steps.some(b => b.actor === o.id) ? castPose(this.s, o.id, this.time) : o
    return endingFrame(f, this.endingTime, hero, friend, (movie ? 15 : 12) * this.scale, o?.size || 0)
  }
  get unlocked() {
    if (this.s.meet) return this.status === 'ending' || this.status === 'won'
    const key = this.s.goal?.trim()
    return !key || this.bag.has(key)
  }
  finishExploring() {
    if (this.s.mode === 'explore' && this.status === 'playing' && this.unlocked) this.complete()
  }
  tap(id: string) {
    if (this.s.mode !== 'explore' || this.status !== 'playing') return
    const item = this.bodies.find(b => b.id === id)
    if (!item) return
    this.aim = null
    if (item.line) {
      this.speech = item.line
      this.spokenUntil = this.time + 2.5
    }
    this.cast('tap', 0, item)
  }
  aimAt(pt: Point) {
    this.aim = { x: pt.x, y: this.s.mode === 'catch' ? 79 : pt.y }
  }
  get frame() {
    if (this.s.mode === 'movie') return sample(this.s, this.time)
    const latest = this.log[0],
      age = latest ? this.time - latest.at : 10
    const got = latest?.kind === 'prize'
    const p = bound(age / 0.58, 0, 1)
    const angle =
      got && this.s.effect === 'spin'
        ? 360 * p
        : latest?.kind === 'danger' && p < 1
          ? Math.sin(p * Math.PI * 6) * 12
          : 0
    const jump = got && this.s.effect === 'jump' ? 16 * 4 * p * (1 - p) : 0
    const line = latest && age < 1.9 ? latest.line : ''
    return {
      x: this.hero.x,
      y: Math.max(9, this.hero.y - jump),
      angle,
      lean: 0,
      pose: 'walk' as const,
      line,
      index: 0,
    }
  }
  get scale() {
    return bound(
      this.altered *
        (this.s.effect === 'grow'
          ? Math.min(1.52, 1 + this.score * 0.1)
          : this.s.effect === 'shrink'
            ? Math.max(0.68, 1 - this.score * 0.09)
            : 1),
      0.54,
      1.7,
    )
  }
  get seconds() {
    return Math.max(0, Math.ceil(this.length - this.time))
  }
  get left() {
    return this.s.target - this.score
  }
  get samples() {
    return tint(this.s) === 'prize' ? this.prizes : this.hazards
  }
  private location() {
    let best = { x: 50, y: 50 },
      space = 0
    for (let i = 0; i < 35; i++) {
      const pt = { x: 10 + this.random() * 80, y: 20 + this.random() * 62 }
      const gap = Math.min(distance(pt, this.hero), ...this.bodies.map(b => distance(pt, b)))
      if (gap > space) {
        space = gap
        best = pt
      }
      if (gap > 16) break
    }
    return best
  }
  private spawn(template: Piece, pos: Point) {
    const item = moving({ ...template, ...pos, id: template.id + '-' + ++this.count }, this.time)
    item.template = template.id
    this.bodies.push(item)
    return item
  }
  private drop() {
    const dodge = this.s.mode === 'dodge'
    const danger = dodge || (this.hazards.length > 0 && this.count % 3 === 2)
    const pool = danger ? this.hazards : this.prizes
    if (!pool.length) return
    const template = pool[this.recovered++ % pool.length]
    const speed = [0, 0.84, 1.08, 1.36][this.s.speed]
    const side = dodge && this.count % 3 === 1
    const x = this.count === 0 ? template.x : 8 + this.random() * 84
    const item = this.spawn(template, side ? { x: -6, y: 12 + this.random() * 76 } : { x, y: -6 })
    const follow = dodge && this.count % 4 === 0
    item.vy = side ? 0 : (23 + this.random() * 9) * speed
    item.vx = side ? 21 * speed : follow ? ((this.hero.x - x) * item.vy) / Math.max(40, this.hero.y + 6) : 0
    this.spawnAt = this.time + (dodge ? 0.66 : 0.88) / speed
  }
  private move(delta: number) {
    const { x, y } = this.input
    const dv = delta * 48
    if (x || y) {
      this.aim = null
      const length = Math.hypot(x, y)
      this.hero.x += (x * dv) / length
      this.hero.y += (y * dv) / (0.5625 * length)
    } else if (this.aim) {
      const d = distance(this.hero, this.aim)
      const a = d > dv ? dv / d : 1
      this.hero.x += (this.aim.x - this.hero.x) * a
      this.hero.y += (this.aim.y - this.hero.y) * a
      if (a === 1) this.aim = null
    }
    this.hero.x = bound(this.hero.x, 5, 95)
    this.hero.y = this.s.mode === 'catch' ? 79 : bound(this.hero.y, 11, 90)
  }
  private contact(o: Moving) {
    const hit =
      distance(this.hero, o) < Math.max(3.9, 3.4 * this.scale + o.size * (o.role === 'danger' ? 0.26 : 0.39))
    if (!hit || o.role === 'decoration') return false
    const event = (kind: Event['kind'], line: string) => {
      this.log = [{ kind, at: this.time, line, id: o.id, x: o.x, y: o.y }, ...this.log].slice(0, 25)
    }
    if (o.role === 'friend') {
      if (!this.touching.has(o.id)) {
        if (o.line) event('talk', o.line)
        this.cast('meet', 0, o)
        if (this.s.mode === 'explore' && this.s.meet === o.id) this.complete()
        this.touching.add(o.id)
      }
      return false
    }
    if (o.role === 'danger') {
      if (this.invincible > 0) return false
      this.hp--
      this.invincible = 1.6
      event('danger', o.line || '哎呀！')
      this.cast('hit', 0, o)
      if (this.hp <= 0 && this.status === 'playing') this.status = 'lost'
      if (this.s.mode === 'find' || this.s.mode === 'explore') {
        const pt = this.location()
        Object.assign(o, pt, { origin: pt, since: this.time })
        return false
      }
      return true
    }
    this.score++
    event('prize', o.line || '+1')
    this.cast('collect', this.score, o)
    if (this.status === 'playing') this.cast('score', this.score, o)
    if (this.s.mode !== 'explore' && this.score >= this.s.target) this.complete()
    return true
  }
  private update(delta: number) {
    const { mode } = this.s
    if (!this.time) this.cast('begin')
    const prev = Math.floor(this.time + 1e-7)
    this.time += delta
    if (Math.floor(this.time + 1e-7) > prev) this.cast('time', prev + 1)
    if (mode === 'movie') {
      const beat = this.frame.index + 1
      if (beat !== this.lastBeat) {
        this.lastBeat = beat
        this.cast('beat', beat)
      }
    }
    if (this.status !== 'playing') return
    const factor = this.slowUntil > this.time ? 0.35 : 1
    this.invincible = Math.max(0, this.invincible - delta)
    if (mode !== 'movie') {
      this.move(delta)
      if (mode === 'catch' || mode === 'dodge') {
        this.spawnAt += delta * (1 - factor)
        if (this.spawnAt <= this.time) this.drop()
      }
    }
    for (const id of this.touching) {
      const pal = this.bodies.find(b => b.id === id)
      if (!pal || distance(this.hero, pal) > 4.1 * this.scale + pal.size * 0.43) this.touching.delete(id)
    }
    let respawn = 0
    this.bodies = this.bodies.filter(b => {
      b.since += delta * (1 - factor)
      if (b.vy || b.vx) {
        b.x += b.vx * delta * factor
        b.y += b.vy * delta * factor
        if (b.move === 'drift' && !b.vx)
          b.x = bound(b.origin.x + Math.sin((this.time - b.since) * 2) * 5, 4, 96)
        if (b.y > 108 || b.x > 107 || b.x < -9) return false
      } else Object.assign(b, roam(b, this.time))
      if (mode !== 'movie' && this.status === 'playing' && this.contact(b)) {
        if (b.role === 'prize' && this.spares > 0) {
          respawn++
          this.spares--
        }
        return false
      }
      return true
    })
    for (let i = 0; i < respawn; i++) this.spawn(this.prizes[this.score % this.prizes.length], this.location())
    if (
      (mode === 'dodge' || mode === 'movie') &&
      this.status === 'playing' &&
      this.time + 1e-7 >= this.length
    ) {
      this.time = this.length
      this.complete()
    }
  }
  tick(dt: number) {
    if (!this.running || !Number.isFinite(dt) || dt <= 0) return
    this.elapsed += dt
    while (this.elapsed + 1e-8 >= 1 / 60 && this.status === 'playing') {
      this.elapsed -= 1 / 60
      this.update(1 / 60)
    }
    if (this.status === 'ending' && this.s.finale) {
      this.endingTime += Math.max(0, this.elapsed)
      this.elapsed = 0
      if (this.endingTime >= finaleLength(this.s.finale)) this.skipEnding()
    }
  }
}
