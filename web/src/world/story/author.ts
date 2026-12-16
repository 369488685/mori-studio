import { newId } from '../engine'
import {
  places,
  biomes,
  items,
  modes,
  effects,
  gestures,
  keys,
  seeded,
  type Scene,
  type Story,
  type Piece,
  type Setting,
  type Source,
  type Role,
  type Game,
  type Sky,
  type Pose,
  type Beat,
  type Outline,
  type Point,
} from './model'

type Theme = { sky: Sky; prize: Source; danger: Source; pal: Source; verbs: string[]; ending: string }
const themes: Record<Setting, Theme> = {
  ocean: {
    sky: 'bubble',
    prize: 'pearl',
    danger: 'jelly',
    pal: 'fish',
    verbs: ['小鱼把一封信塞进了泡泡里。', '海底的月光不见了。'],
    ending: '珍珠照亮了回家的海沟。',
  },
  space: {
    sky: 'spark',
    prize: 'star',
    danger: 'planet',
    pal: 'rocket',
    verbs: ['月亮的口袋破了一个洞。', '火箭迷路了，星图上只剩一个小点。'],
    ending: '整个银河都亮起了小夜灯。',
  },
  forest: {
    sky: 'clear',
    prize: 'mushroom',
    danger: 'drop',
    pal: 'tree2',
    verbs: ['树洞里传来好小好小的敲门声。', '树叶背面长出了一张藏宝图。'],
    ending: '蘑菇屋的门开了，里面是一场生日会！',
  },
  shore: {
    sky: 'sunset',
    prize: 'shell',
    danger: 'storm',
    pal: 'fish',
    verbs: ['海浪送来一个会说话的瓶子。', '小船回来了，可灯塔还没睡醒。'],
    ending: '灯塔闪了三下，船长说这是谢谢的意思。',
  },
  snow: {
    sky: 'snow',
    prize: 'heart',
    danger: 'storm',
    pal: 'snowman',
    verbs: ['雪人想看看春天的颜色。', '小雪人早上醒来，发现脚印跑走了。'],
    ending: '雪地里开出了第一朵花。',
  },
  candy: {
    sky: 'clear',
    prize: 'candy',
    danger: 'drop',
    pal: 'castle',
    verbs: ['今天是甜甜节，城堡里却一点也不甜。', '糖果屋的小厨师想烤一块云朵蛋糕。'],
    ending: '大家分到了一块云朵味的蛋糕。',
  },
  desert: {
    sky: 'sunset',
    prize: 'gem',
    danger: 'storm',
    pal: 'puff',
    verbs: ['沙漠里有一扇通往春天的门。', '一阵风偷走了绿洲的钥匙。'],
    ending: '沙丘后传来泉水叮咚的声音。',
  },
  town: {
    sky: 'clear',
    prize: 'apple',
    danger: 'drop',
    pal: 'tree4',
    verbs: ['小镇开了一家只在周末出现的商店。', '小镇的颜色都被风吹跑了。'],
    ending: '街角传来音乐，所有窗户都亮起了灯。',
  },
  dream: {
    sky: 'clear',
    prize: 'flowers',
    danger: 'storm',
    pal: 'puff',
    verbs: ['一颗星球在等你给它起名字。', '这里的花儿会记住每一个笑声。'],
    ending: '小小星球开满了会笑的花。',
  },
  paper: { sky: 'clear', prize: 'star', danger: 'drop', pal: 'puff', verbs: ['', ''], ending: '' },
}
const pick = <T>(list: T[], random = Math.random) => list[Math.floor(random() * list.length)]
const seed = () => Math.floor(Math.random() * 2147483647)
export function piece(role: Role, source: Source, pt: Point = { x: 51, y: 42 }): Piece {
  return {
    id: newId(),
    role,
    source,
    ...pt,
    size: role === 'prize' ? 8 : role === 'danger' ? 9 : 15,
    move: role === 'danger' ? 'drift' : role === 'friend' ? 'bob' : 'still',
    line: '',
  }
}
export const step = (pose: Pose = 'walk', line = '', x = 70, y = 69): Beat => ({
  pose,
  line,
  x,
  y,
  duration: 3,
})
export function blank(hero: string, place: Setting = 'paper'): Scene {
  return {
    id: newId(),
    staged: false,
    meet: null,
    finale: null,
    magic: [],
    goal: '',
    terrain: null,
    biome: place === 'dream' ? pick(keys(biomes)) : 'valley',
    place,
    title: place === 'paper' ? '我的故事' : places[place],
    hero,
    mode: 'movie',
    weather: themes[place].sky,
    seed: seed(),
    paper: '#fff4df',
    painting: '',
    start: { x: 32, y: 70 },
    intro: '',
    finish: '',
    objects: [],
    steps: [step()],
    exits: [],
    target: 3,
    seconds: 12,
    lives: 3,
    effect: 'hearts',
    speed: 1,
  }
}
export function freshPoint(s: Scene, random = Math.random): Point {
  const occupied = [s.start, ...s.objects]
  let best = { x: 50, y: 53 },
    score = -1
  for (let i = 0; i < 35; i++) {
    const p = { x: Math.round(12 + 76 * random()), y: Math.round(18 + 64 * random()) }
    const gap = Math.min(...occupied.map(o => Math.hypot(o.x - p.x, (o.y - p.y) * 0.57)))
    if (gap > score) {
      score = gap
      best = p
    }
    if (gap > 14) break
  }
  return best
}
export function changeMode(s: Scene, mode: Game): Scene {
  const t = themes[s.place]
  const objects = s.objects.slice()
  const must = mode === 'movie' || mode === 'explore' ? null : mode === 'dodge' ? 'danger' : 'prize'
  if (must && !objects.some(o => o.role === must) && objects.length < 32)
    objects.push(piece(must, must === 'danger' ? t.danger : t.prize, { x: 62, y: 32 }))
  return {
    ...s,
    mode,
    meet: mode === 'explore' ? s.meet : null,
    objects,
    start: mode === 'catch' ? { x: s.start.x, y: 79 } : s.start,
  }
}
type Cast = { prize?: Source; danger?: Source | null; friend?: Source | null }
function distribute(s: Scene, cast: Cast) {
  const random = seeded(s.seed)
  const objects: Piece[] = []
  const insert = (role: Role, source: Source, pos?: Point) => {
    const p = piece(role, source, pos || freshPoint({ ...s, objects }, random))
    if (s.mode === 'movie') p.move = pick(['bob', 'drift', 'still'] as const satisfies Piece['move'][], random)
    objects.push(p)
  }
  if (cast.friend) insert('friend', cast.friend, { x: 76, y: 37 })
  if (s.mode === 'explore') {
    insert('friend', cast.prize || 'star', { x: 27, y: 54 })
    const key = objects[objects.length - 1]
    key.line = '点点我！'
    s.magic = [
      {
        id: newId(),
        when: 'tap',
        object: key.id,
        then: 'rainbow',
        sky: 'clear',
        n: 1,
        line: '',
        enabled: true,
      },
    ]
  }
  if (s.mode === 'find' || s.mode === 'catch') {
    for (let i = 0; i < (s.mode === 'find' ? Math.min(s.target, 8) : 1); i++)
      insert('prize', cast.prize || themes[s.place].prize)
  }
  if (s.mode === 'dodge' || cast.danger) insert('danger', cast.danger || themes[s.place].danger)
  return { ...s, objects }
}
export function makeScene(hero: string, place: Setting, mode: Game, serial = seed()) {
  const t = themes[place],
    random = seeded(serial)
  const target = 2 + Math.floor(random() * 4)
  const seconds = pick([8, 10, 12, 15], random)
  const friend = pick([t.pal, null, t.pal], random)
  const danger =
    mode === 'movie' || mode === 'explore' || (mode !== 'dodge' && random() < 0.32) ? null : t.danger
  const intro = pick(t.verbs, random)
  const hint =
    mode === 'movie'
      ? ''
      : mode === 'explore'
        ? '点点舞台上的宝物，会发生什么？'
        : mode === 'dodge'
          ? '坚持' + seconds + '秒，穿过这片' + items[t.danger as keyof typeof items] + '。'
          : (mode === 'catch' ? '接住' : '找齐') + target + '个' + items[t.prize as keyof typeof items] + '吧！'
  const start = { x: mode === 'movie' ? 22 : 48, y: mode === 'catch' ? 79 : 70 }
  const pose = pick(
    keys(gestures).filter(k => k !== 'sleep'),
    random,
  )
  return distribute(
    {
      ...blank(hero, place),
      seed: serial,
      biome: place === 'dream' ? keys(biomes)[Math.floor(serial / 6) % keys(biomes).length] : 'valley',
      title: places[place] + '奇遇',
      intro: intro + hint,
      finish: t.ending,
      target,
      seconds,
      mode,
      start,
      effect: pick(keys(effects), random),
      steps: [
        step('walk', '咦？这里好像有声音。', 43, 72),
        step(pose, '你愿意和我交朋友吗？', 66, 54),
        step('jump', '一起出发吧！', 77, 72),
      ],
    },
    { prize: t.prize, danger, friend },
  )
}
export function randomScene(hero: string, except?: Setting) {
  return makeScene(hero, pick(keys(places).filter(p => p !== 'paper' && p !== except)), pick(keys(modes)))
}
export function surprise(hero: string, except?: Setting): Story {
  const pool = keys(places).filter(p => p !== 'paper' && p !== except)
  const location = () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
  const first = makeScene(hero, location(), pick<Game>(['find', 'catch', 'movie', 'dodge']))
  const left = makeScene(hero, location(), pick(keys(modes).filter(k => k !== first.mode && k !== 'movie')))
  const right = makeScene(hero, location(), 'movie')
  const trigger = pick(['打开背包，里面藏着两张车票。', '云朵变成两扇门。', '风里飞来两架纸飞机。'])
  first.finish = trigger + '想先去哪儿？'
  first.exits = [
    { label: '去' + places[left.place], to: left.id },
    { label: '去' + places[right.place], to: right.id },
  ]
  left.exits = [{ label: '在这里安家', to: 'end' }]
  right.steps[0].line = pick(['这趟旅行真奇妙！', '我把这张车票送给你。', '原来你也收到了邀请！'])
  right.steps[2].line = right.finish
  return { scenes: [first, left, right] }
}
export function fromOutline(plan: Outline, hero: string): Story {
  const scenes = plan.scenes.map(({ prize, danger, friend, choices: _, steps, ...v }) => {
    const base = blank(hero, v.place)
    return distribute(
      {
        ...base,
        ...v,
        steps: steps.length ? steps : base.steps,
        start: { x: v.mode === 'movie' ? 23 : 48, y: v.mode === 'catch' ? 79 : 69 },
      },
      { prize, danger, friend },
    )
  })
  scenes.forEach((s, i) => {
    s.exits = plan.scenes[i].choices.map(c => ({ label: c.label, to: c.to ? scenes[c.to - 1].id : 'end' }))
  })
  return { scenes }
}
export function replaceActor(
  story: Story | undefined | null,
  id: string,
  next: string,
  all = true,
  sceneId = '',
) {
  if (!story) return story
  return {
    scenes: story.scenes.map(s =>
      all || s.id === sceneId
        ? {
            ...s,
            hero: s.hero === id ? next : s.hero,
            objects: s.objects.map(o => (o.source === '@' + id ? { ...o, source: ('@' + next) as Source } : o)),
          }
        : s,
    ),
  }
}
export function validOrder(scenes: Scene[]) {
  return scenes.every(
    (s, i) =>
      s.exits.every(e => e.to === 'end' || scenes.slice(i + 1).some(t => t.id === e.to)) &&
      (s.magic || []).every(m => m.then !== 'portal' || scenes.slice(i + 1).some(t => t.id === m.to)),
  )
}
export function removeScene(story: Story, id: string): Story {
  return {
    scenes: story.scenes
      .filter(s => s.id !== id)
      .map(s => ({
        ...s,
        exits: s.exits.filter(c => c.to !== id),
        magic: s.magic?.filter(m => m.then !== 'portal' || m.to !== id),
      })),
  }
}
export function sceneHint(s: Scene) {
  return (
    (s.place === 'dream' ? biomes[s.biome ?? 'valley'] : places[s.place]) +
    ' · ' +
    modes[s.mode] +
    (s.mode === 'movie'
      ? ' ' + s.steps.length + ' 段'
      : s.mode === 'dodge'
        ? ' ' + s.seconds + ' 秒'
        : s.mode === 'explore'
          ? s.meet
            ? ' · 遇见伙伴'
            : ' · 点击互动'
          : ' × ' + s.target)
  )
}
