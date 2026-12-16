// Public rule vocabulary is deliberately finite. The same scheduler drives
// the interactive editor, exports and deterministic tests. Time is virtual.
export const events = {
  tap: '点一下伙伴',
  timer: '每隔几秒',
  candy: '吃到糖果',
  carrot: '吃到萝卜',
  mushroom: '吃到蘑菇',
  rain: '开始下雨',
  cloud: '碰到云朵',
  night: '夜幕降临',
  day: '天亮了',
  big: '变大以后',
  door: '进不了门',
  now: '第一次见面',
}
export const actions = {
  grow: '身体变大',
  shrink: '缩小一点',
  jump: '跳一跳',
  wings: '长翅膀飞起来',
  candy: '下糖果雨',
  rain: '来一场雨',
  mushroom: '长出蘑菇',
  rainbow: '挂上彩虹',
  flower: '开出鲜花',
  snow: '下雪',
  carrot: '长出萝卜',
  stars: '下星星雨',
  night: '变成夜晚',
  day: '变成白天',
  sleep: '睡着了',
  wake: '醒来',
  home: '回家',
  reset: '恢复原样',
  heart: '冒出爱心',
  sun: '放晴',
}
export type Trigger = keyof typeof events
export type Action = keyof typeof actions
export type Law = { when: Trigger; then: Action; seconds: number; target: string }
export type Rule = Law & { id: string; enabled: boolean }
export type Theme = 'spring' | 'night' | 'sunset'
export const tools = {
  tree1: '松树',
  tree2: '苹果树',
  tree4: '樱花树',
  hut: '小木屋',
  mushroom: '蘑菇',
  flowers: '花丛',
  pond: '池塘',
  rock: '小山',
}
export type Tool = keyof typeof tools
export type Thing = {
  id: string
  kind: Tool | 'momo' | 'doodle'
  name: string
  x: number
  y: number
  image?: string
  original?: string
  look?: import('./clay').Look | 'doll'
  doll?: import('./doll').Recipe | null
}
export type WorldData = {
  mode?: 'island' | 'story'
  story?: import('./story/model').Story | null
  rules: Rule[]
  things: Thing[]
  theme: Theme
}
export const isActor = (t: Thing) => t.kind === 'momo' || t.kind === 'doodle'
type Visual = 'candy' | 'carrot' | 'mushroom' | 'flowers' | 'star' | 'snow' | 'drop' | 'heart'
export type Actor = {
  size: number
  flight: number
  leap: number
  rest: boolean
  home: number
  won: boolean
  blocked: boolean
}
export type FX = {
  id: number
  type: Visual
  start: number
  x: number
  y: number
  t: number
  duration: number
  auto: boolean
  target: string
  chain: number
}
type Turn = { at: number; target: string; fire: Trigger; chain: number }
export type Log = { at: number; message: string; rule?: string }
function fresh(): Actor {
  return { size: 1, flight: -100, leap: -100, rest: false, home: -100, won: false, blocked: false }
}
export const ruleName = (r: Law) =>
  (r.when === 'timer' ? '每隔 ' + r.seconds + ' 秒' : events[r.when]) + ' → ' + actions[r.then]
export const newId = () => Math.random().toString(36).slice(2, 12)
export function onLand(x: number, y: number) {
  return ((x - 50) / 40) ** 2 + ((y - 54) / 20.2) ** 2 < 1 && y > 37
}
export const glyph = (key: string) => {
  if (
    [
      'candy',
      'mushroom',
      'carrot',
      'momo',
      'flowers',
      'star',
      'tree1',
      'tree2',
      'tree4',
      'hut',
      'puff',
    ].includes(key)
  )
    return key
  return (
    {
      flower: 'flowers',
      cloud: 'puff',
      home: 'hut',
      door: 'hut',
      stars: 'star',
      grow: 'momo',
      shrink: 'momo',
    } as Record<string, string>
  )[key]
}
export class Simulator {
  clock = 0
  world: WorldData
  actors: Record<string, Actor> = Object.create(null)
  timer: Record<string, number> = Object.create(null)
  effects: FX[] = []
  pending: Turn[] = []
  log: Log[] = []
  theme: Theme = 'spring'
  rainbow = -100
  weather = 'sun'
  weatherEnd = -1
  seq = 0
  last = ''
  warn = ''
  win = ''
  constructor(
    world: WorldData,
    public random = () => Math.random(),
  ) {
    this.world = world
    this.update(world, true)
  }
  note(message: string, rule?: string) {
    this.log = [{ message, rule, at: this.clock }, ...this.log].slice(0, 12)
    if (rule) this.last = rule
  }
  update(world: WorldData, first = false) {
    const before = this.world
    if (first || before.theme !== world.theme) this.theme = world.theme
    this.world = world
    const actors: Record<string, Actor> = Object.create(null)
    for (const item of world.things.filter(isActor)) {
      actors[item.id] = this.actors[item.id] || fresh()
    }
    this.actors = actors
    this.pending = this.pending.filter(e => !!actors[e.target])
    this.effects = this.effects.filter(e => !!actors[e.target])
    const timers = new Set(world.rules.filter(r => r.enabled && r.when === 'timer').map(r => r.id))
    for (const k of Object.keys(this.timer)) if (!timers.has(k)) delete this.timer[k]
    for (const r of world.rules) {
      const old = before.rules.find(v => v.id === r.id)
      const changed =
        first ||
        !old ||
        !old.enabled ||
        old.when !== r.when ||
        old.then !== r.then ||
        old.seconds !== r.seconds ||
        old.target !== r.target
      if (!r.enabled) continue
      if (changed && r.when === 'timer') this.timer[r.id] = this.clock + r.seconds
      if (changed && r.when === 'now') this.execute(r)
    }
    this.warn = ''
  }
  add(when: Trigger, target: string, delay: number, chain: number) {
    if (this.pending.length < 48)
      this.pending.push({ at: this.clock + delay, target, fire: when, chain: chain + 1 })
  }
  trigger(when: Trigger, target = 'momo', chain = 0) {
    if (chain > 12) {
      this.warn = '我发现法则在绕圈！暂停了这条连锁反应，试着关掉其中一条。'
      this.note(this.warn)
      return
    }
    const group = ['rain', 'day', 'night'].includes(when)
    const rules = this.world.rules.filter(r => r.enabled && r.when === when && (group || r.target === target))
    for (const r of rules) this.execute(r, chain)
    if (!rules.length && ['tap', 'candy', 'carrot', 'mushroom'].includes(when))
      this.note(events[when] + '了！要不要为它加一条法则？')
  }
  execute(rule: Rule, chain = 0) {
    if (!rule.enabled || !this.actors[rule.target]) return
    const actor = this.world.things.find(o => o.id === rule.target)
    this.note((actor?.name || '') + ' · ' + ruleName(rule), rule.id)
    this.do(rule.then, rule.target, chain)
  }
  spawn(type: Visual, count: number, target: string, chain: number, auto = false) {
    const obj = this.world.things.find(o => o.id === target)
    for (let i = 0; i < count; i++) {
      const touch = auto && i === 0
      const x = touch ? (obj?.x ?? 49) : 19 + this.random() * 61
      const y = touch ? (obj?.y ?? 65) - 6 : 46 + this.random() * 22
      const duration =
        type === 'flowers'
          ? 7
          : type === 'mushroom' || type === 'carrot'
            ? 8
            : type === 'drop'
              ? 1.1
              : type === 'heart'
                ? 1.85
                : 3.2
      this.effects.push({
        id: ++this.seq,
        type,
        x,
        y,
        start: this.clock + (touch ? 0 : 0.15 + this.random() * (type === 'drop' ? 3 : 1.55)),
        t: 0,
        duration,
        auto: touch,
        target,
        chain,
      })
    }
    if (this.effects.length > 125) this.effects.splice(0, this.effects.length - 125)
  }
  eat(fx: FX, target = fx.target) {
    if (!this.effects.includes(fx)) return
    this.effects = this.effects.filter(v => v !== fx)
    if (fx.type === 'candy' || fx.type === 'mushroom' || fx.type === 'carrot')
      this.trigger(fx.type, target, fx.chain + 1)
    if (fx.type === 'star') {
      this.do('heart', target)
      this.note('你接住了一颗星星！')
    }
  }
  do(action: Action, target = 'momo', chain = 0) {
    const a = this.actors[target]
    if (!a) return
    if (!chain) this.warn = ''
    const name = this.world.things.find(t => t.id === target)?.name || '小伙伴'
    if (action === 'candy' || action === 'stars' || action === 'snow' || action === 'rain') {
      this.weather = action
      this.weatherEnd = this.clock + 5
      this.spawn(
        action === 'rain' ? 'drop' : action === 'stars' ? 'star' : action,
        action === 'rain' ? 58 : action === 'snow' ? 40 : 12,
        target,
        chain,
        action === 'candy',
      )
      if (action === 'rain') this.add('rain', target, 0.4, chain)
      return
    }
    if (action === 'grow') {
      a.size = Math.min(1.95, a.size + 0.42)
      this.add('big', target, 0.36, chain)
      a.leap = this.clock
    }
    if (action === 'shrink' || action === 'reset') {
      a.size = action === 'reset' ? 1 : Math.max(0.54, a.size - 0.48)
      if (action === 'reset') {
        a.rest = false
        a.flight = -100
      }
      if (a.size <= 1.27 && a.blocked) {
        this.note('现在大小正好，再试试回家吧！')
        a.blocked = false
        this.warn = ''
      }
    }
    if (action === 'jump') {
      a.leap = this.clock
      a.rest = false
    }
    if (action === 'wings') {
      a.rest = false
      a.flight = this.clock
      this.add('cloud', target, 1.27, chain)
    }
    if (action === 'rainbow') this.rainbow = this.clock
    if (action === 'sleep') a.rest = true
    if (action === 'wake') a.rest = false
    if (action === 'night' || action === 'day') {
      this.theme = action === 'night' ? 'night' : 'spring'
      this.add(action, target, 0.32, chain)
    }
    if (action === 'sun') {
      this.weather = 'sun'
      this.effects = this.effects.filter(e => e.type !== 'drop' && e.type !== 'snow')
      this.theme = 'spring'
      this.add('day', target, 0.35, chain)
    }
    if (action === 'mushroom' || action === 'carrot') this.spawn(action, 5, target, chain, true)
    if (action === 'flower') this.spawn('flowers', 11, target, chain)
    if (action === 'heart') this.spawn('heart', 12, target, chain)
    if (action === 'home') {
      a.home = this.clock
      a.won = false
      a.rest = false
      if (a.size > 1.27) {
        a.blocked = true
        this.warn = name + '太大，进不了门！你能想办法让它变小吗？'
        this.note(this.warn)
        this.add('door', target, 1.04, chain)
      } else {
        a.blocked = false
        a.won = true
        this.win = name + '到家了！'
        this.note(this.win)
        this.spawn('heart', 9, target, chain)
      }
    }
  }
  tick(delta: number) {
    this.clock += delta
    if (this.clock > this.weatherEnd) this.weather = 'sun'
    for (const r of this.world.rules)
      if (r.enabled && r.when === 'timer' && this.clock >= this.timer[r.id]) {
        this.timer[r.id] += r.seconds
        this.execute(r)
      }
    const due = this.pending.filter(e => e.at <= this.clock)
    this.pending = this.pending.filter(e => e.at > this.clock)
    due.forEach(e => this.trigger(e.fire, e.target, e.chain))
    const eat: FX[] = []
    for (const fx of this.effects) {
      fx.t = (this.clock - fx.start) / fx.duration
      if (fx.auto && this.clock - fx.start > (fx.type === 'candy' ? 1.38 : 1.04)) eat.push(fx)
    }
    eat.forEach(f => this.eat(f))
    this.effects = this.effects.filter(x => x.t < 1)
  }
}
export function generateRules(world: WorldData) {
  const lines = world.rules.map(
    r =>
      '  // ' +
      ruleName(r) +
      (r.enabled ? '' : '（已关闭）') +
      '\n  on(' +
      JSON.stringify(r.when) +
      ', ' +
      JSON.stringify(r.then) +
      ', ' +
      JSON.stringify(r.target) +
      ', ' +
      r.seconds +
      ', ' +
      JSON.stringify(r.id) +
      ', ' +
      r.enabled +
      ');',
  )
  return ['function rulesForIsland(on) {', ...lines, '}'].join('\n')
}
