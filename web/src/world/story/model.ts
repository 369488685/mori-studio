import type { Thing } from '../engine'
export const places = {
  ocean: '珊瑚海底',
  forest: '蘑菇森林',
  space: '月球基地',
  shore: '灯塔海岸',
  snow: '冰雪山谷',
  candy: '糖果城堡',
  desert: '落日沙漠',
  town: '彩虹小镇',
  paper: '空白画纸',
  dream: '幻想星球',
}
export const modes = { find: '寻宝', catch: '接东西', dodge: '躲避', movie: '动画', explore: '自由互动' }
export const biomes = { valley: '山谷湖畔', isles: '云海浮岛', rings: '星环天际', reef: '珊瑚花园' }
export type Biome = keyof typeof biomes
export const skies = {
  clear: '晴天',
  bubble: '泡泡',
  rain: '下雨',
  snow: '下雪',
  spark: '流星',
  sunset: '日落',
  night: '夜晚',
}
export const animals = {
  bunny: '小白兔',
  kitten: '小猫',
  puppy: '小狗',
  fox: '小狐狸',
  bear: '小熊',
  panda: '熊猫',
  chick: '小鸡',
  frog: '小青蛙',
  penguin: '企鹅',
  dino: '小恐龙',
}
export const items = {
  ...animals,
  star: '星星',
  pearl: '珍珠',
  gem: '宝石',
  apple: '苹果',
  candy: '糖果',
  heart: '爱心',
  shell: '贝壳',
  carrot: '胡萝卜',
  mushroom: '蘑菇',
  flowers: '鲜花',
  fish: '小鱼',
  jelly: '水母',
  drop: '雨滴',
  storm: '乌云',
  puff: '白云',
  rocket: '火箭',
  planet: '星球',
  snowman: '雪人',
  castle: '城堡',
  coral: '珊瑚',
  tree1: '松树',
  tree2: '苹果树',
  tree4: '樱花树',
  hut: '小木屋',
  momo: '团子',
}
export const roles = { prize: '宝物', danger: '障碍', friend: '伙伴', decoration: '装饰' }
export const motions = { still: '不动', drift: '摇摆', bob: '上下飘', patrol: '来回走' }
export const gestures = {
  walk: '走过去',
  glide: '飞过去',
  jump: '跳过去',
  dance: '跳舞',
  spin: '转圈',
  sleep: '睡着了',
}
export const effects = {
  jump: '跳一下',
  grow: '变大',
  hearts: '冒爱心',
  rainbow: '出彩虹',
  shrink: '变小',
  spin: '转圈',
}
export type Setting = keyof typeof places
export type Game = keyof typeof modes
export type Sky = keyof typeof skies
export type Pose = keyof typeof gestures
export type Effect = keyof typeof effects
export type Source = keyof typeof items | `@${string}`
export type Point = { x: number; y: number }
export type Role = keyof typeof roles
export type Piece = Point & {
  fromPlot?: boolean
  id: string
  role: Role
  source: Source
  size: number
  move: keyof typeof motions
  line: string
}
export type Beat = Point & { actor?: string | null; path?: Point[]; line: string; pose: Pose; duration: number }
export type Way = { label: string; to: string }
export const endings = {
  home: '回家',
  walk: '牵手散步',
  hug: '抱一抱',
  dance: '跳舞',
  spin: '转圈',
  jump: '欢呼跳跃',
  glide: '飞上天空',
  sleep: '睡着了',
  still: '停留',
}
export type Finale = {
  action: keyof typeof endings
  friend?: string | null
  sky?: Sky | null
  place?: Setting | null
  rainbow?: boolean
}
export const triggers = {
  begin: '刚开始',
  score: '收到第几个宝物',
  collect: '每次收到宝物',
  hit: '碰到障碍',
  meet: '遇见伙伴',
  time: '过了几秒',
  beat: '动画第几个动作',
  tap: '点一下道具',
}
export const spells = {
  weather: '改变天气',
  say: '说一句话',
  rainbow: '挂上彩虹',
  grow: '变大一点',
  shrink: '缩小一点',
  heal: '加一颗心',
  shield: '得到保护罩',
  slow: '让时间变慢',
  portal: '穿过传送门',
  finish: '直接到结局',
  gift: '装进背包',
}
export type Magic = {
  id: string
  need?: string
  gift?: string
  when: keyof typeof triggers
  then: keyof typeof spells
  n: number
  sky: Sky
  line: string
  object?: string | null
  to?: string | null
  enabled: boolean
}
export type Scene = {
  staged?: boolean
  meet?: string | null
  finale?: Finale | null
  biome?: Biome
  magic?: Magic[]
  goal?: string
  terrain?: number | null
  id: string
  title: string
  place: Setting
  weather: Sky
  mode: Game
  hero: string
  start: Point
  intro: string
  finish: string
  objects: Piece[]
  steps: Beat[]
  exits: Way[]
  target: number
  seconds: number
  lives: number
  effect: Effect
  speed: 1 | 2 | 3
  seed: number
  paper: string
  painting: string
}
export type Story = { scenes: Scene[] }
export type OutlineScene = Pick<
  Scene,
  'title' | 'intro' | 'finish' | 'place' | 'mode' | 'weather' | 'target' | 'seconds' | 'effect' | 'steps'
> & {
  prize: Source
  danger: Source | null
  friend: Source | null
  choices: { label: string; to: number }[]
}
export type Outline = { scenes: OutlineScene[] }
export const keys = <T extends object>(object: T) => Object.keys(object) as (keyof T)[]
export const bound = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
export function sourceName(src: Source, actors: Thing[]) {
  return src.startsWith('@')
    ? actors.find(t => t.id === src.slice(1))?.name || '伙伴'
    : items[src as keyof typeof items]
}
export function pointAt(node: Element, x: number, y: number) {
  const rect = node.getBoundingClientRect()
  return {
    x: bound(Math.round(((x - rect.left) * 1000) / rect.width) / 10, 5, 95),
    y: bound(Math.round(((y - rect.top) * 1000) / rect.height) / 10, 10, 90),
  }
}
export function objective(s: Scene, actors: Thing[]) {
  const friend = s.mode === 'explore' && s.objects.find(o => o.id === s.meet)
  if (friend) return '走到' + sourceName(friend.source, actors) + '身边'
  const target = [...new Set(s.objects.filter(o => o.role === 'prize').map(o => sourceName(o.source, actors)))]
  const name = target.length === 1 ? target[0] : '宝物'
  const avoid = s.objects.some(o => o.role === 'danger') ? '，躲开红圈' : ''
  if (s.mode === 'explore')
    return s.goal?.trim() ? '把「' + s.goal.trim() + '」装进背包' : '自由探索 · 点点舞台上的道具'
  if (s.mode === 'movie') return '看动画 · ' + s.steps.reduce((sum, b) => sum + b.duration, 0) + ' 秒'
  if (s.mode === 'dodge') return '躲开红圈 ' + s.seconds + ' 秒'
  return (s.mode === 'catch' ? '左右移动，接住 ' : '移动主角，找齐 ') + s.target + ' 个' + name + avoid
}
export function finaleName(s: Scene, actors: Thing[]) {
  const f = s.finale
  if (!f) return ''
  const friend = s.objects.find(o => o.id === f.friend)
  const name = friend && sourceName(friend.source, actors)
  const action = f.action === 'home' && name ? '手拉手回家' : endings[f.action]
  return [
    f.place && places[f.place],
    f.sky && skies[f.sky],
    f.rainbow && '出彩虹',
    (name ? '和' + name + '一起' : '') + action,
  ]
    .filter(Boolean)
    .join(' · ')
}
export function routes(story: Story, index: number): Way[] {
  const s = story.scenes[index]
  const next = story.scenes[index + 1]
  return s.exits.length ? s.exits : next ? [{ label: '下一幕 · ' + next.title, to: next.id }] : []
}
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (Math.imul(1664525, a) + 1013904223) >>> 0
    return a / 4294967296
  }
}
export const duration = (s: Scene) => s.steps.reduce((n, b) => n + b.duration, 0)
