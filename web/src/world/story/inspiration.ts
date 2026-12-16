import { newId } from '../engine'
import { blank, makeScene, piece, step, surprise } from './author'
import { items, keys, places, type Scene, type Story, type Setting, type Game, type Magic } from './model'

export const patterns = {
  mystery: '随便抽',
  fork: '两个结局',
  trip: '闯关旅行',
  join: '分头再会',
  secret: '秘密通道',
  film: '小电影',
}
export type Pattern = keyof typeof patterns
const pick = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]
const friends = [
  { image: 'puff', name: '棉花云', wish: '想画一幅彩虹', goal: '拧开颜料瓶，天空铺满了七种颜色！' },
  {
    image: 'fish',
    name: '泡泡鱼',
    wish: '想找到一首失传的歌',
    goal: '原来每一步脚印都是音符。大家跟着泡泡鱼唱了起来！',
  },
  {
    image: 'jelly',
    name: '小水母',
    wish: '想找一个愿意听故事的朋友',
    goal: '我坐下来，听小水母讲了一整晚海里的故事。',
  },
  {
    image: 'star',
    name: '小星星',
    wish: '想在天亮前回到天空',
    goal: '一阵风托起小星星。再抬头看，它正朝我眨眼睛呢。',
  },
] as const
function enchant(s: Scene, when: Magic['when'], then: Magic['then'], n = 1) {
  s.magic = [
    {
      id: newId(),
      when,
      then,
      n,
      sky: pick(['spark', 'bubble', 'snow', 'sunset'] as const),
      line: '',
      enabled: true,
    },
  ]
}
function reward(s: Scene) {
  // The treasure in a free-play scene already responds to a tap.
  if (s.mode === 'explore') return s
  if (s.mode === 'movie') enchant(s, 'beat', 'rainbow', 2)
  else if (s.mode === 'dodge') enchant(s, 'time', 'shield', 3)
  else enchant(s, 'score', pick(['weather', 'rainbow', 'shield'] as const), Math.min(2, s.target))
  return s
}
// Pay attention to an optional clue at the first stop and a new ending opens
// at the next. The two routes only use the same editable laws as a child's book.
function secretPassage(hero: string, pool: Setting[]): Story {
  const stop = () => blank(hero, pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
  const start = stop(),
    station = stop(),
    home = stop(),
    hidden = stop()
  const guide = pick(friends)
  const clue = pick(['shell', 'gem', 'mushroom', 'apple', 'candy'] as const)
  const ticket = pick(['云朵车票', '星光车票', '月牙车票'] as const)
  const key = items[clue] + '印章'
  const transport = pick(['rocket', 'hut', 'castle'] as const)
  const first = piece('friend', guide.image, { x: 26, y: 42 })
  const stamp = piece('friend', clue, { x: 76, y: 61 })
  const gate = piece('friend', transport, { x: 73, y: 40 })
  const tap = (object: string, then: Magic['then'], args: Partial<Magic>): Magic => ({
    id: newId(),
    object,
    when: 'tap',
    then,
    n: 1,
    sky: 'spark',
    line: '',
    enabled: true,
    ...args,
  })
  start.mode = 'explore'
  start.title = guide.name + '的秘密车票'
  start.start = { x: 46, y: 74 }
  start.intro =
    guide.name +
    '想带你去' +
    places[home.place] +
    '。点点' +
    items[guide.image] +
    '拿车票。听说' +
    items[clue] +
    '还会给车票盖章！'
  start.finish = '行李带好了吗？下一站，' + places[station.place] + '。'
  start.goal = ticket
  start.objects = [first, stamp]
  start.magic = [
    tap(first.id, 'gift', { gift: ticket }),
    tap(stamp.id, 'gift', { need: ticket, gift: key }),
    tap(stamp.id, 'rainbow', { need: ticket }),
  ]
  station.mode = 'explore'
  station.title = '会移动的车站'
  station.intro = '带着车票，可以直接出发。如果盖了章，试着点一下' + items[transport] + '，看看会通往哪里。'
  station.finish = '叮咚！车门打开了。'
  station.objects = [{ ...gate, size: 23 }]
  station.goal = ticket
  station.magic = [tap(gate.id, 'portal', { need: key, to: hidden.id })]
  station.exits = [{ label: '去' + places[home.place], to: home.id }]
  home.exits = [{ label: '收好车票', to: 'end' }]
  for (const s of [home, hidden]) {
    const secret = s === hidden
    const partner = piece('friend', guide.image, { x: 79, y: 43 })
    s.title = secret ? '地图外的车站' : guide.name + '的心愿'
    s.intro = secret
      ? '车票上的印章变成了一扇门，门后是' + places[s.place] + '。'
      : '到站啦！' + guide.name + '一直' + guide.wish + '。'
    s.finish = secret ? '我们在车票背面画下这条秘密路线，留给下一位小旅客。' : guide.goal
    s.objects = [partner]
    s.steps = [
      step('walk', secret ? '地图上怎么没有这一站？' : '我们一起试试看！', 42, 69),
      {
        ...step('glide', secret ? '因为这是你发现的地方呀！' : '谢谢你陪我来到这里！', 67, 53),
        actor: partner.id,
      },
      step(secret ? 'spin' : 'dance', secret ? '我要给这一站起个名字。' : '我们的心愿实现啦！', 36, 70),
    ]
    enchant(s, 'beat', secret ? 'weather' : 'rainbow', 2)
    if (secret) s.magic![0].sky = s.weather === 'spark' ? 'snow' : 'spark'
  }
  return { scenes: [start, station, home, hidden] }
}
export function inspiration(hero: string, except?: Setting, style: Pattern = 'mystery'): Story {
  const type = style === 'mystery' ? pick(keys(patterns).filter(k => k !== 'mystery')) : style
  if (type === 'fork') {
    const draft = surprise(hero, except)
    draft.scenes.forEach(reward)
    return draft
  }
  const placesLeft = keys(places).filter(key => key !== 'paper' && key !== except)
  if (type === 'secret') return secretPassage(hero, placesLeft)
  const guide = pick(friends)
  const games: Game[] = ['find', 'catch', 'dodge']
  const stops = type === 'film' ? pick([2, 3, 4]) : type === 'join' ? 4 : pick([3, 4, 5])
  const scenes: Scene[] = []
  for (let i = 0; i < stops; i++) {
    const prior = scenes.at(-1)
    const place = placesLeft.splice(Math.floor(Math.random() * placesLeft.length), 1)[0]
    const last = i === stops - 1
    const mode: Game = type === 'film' || last ? 'movie' : pick(games.filter(g => g !== prior?.mode))
    const s = makeScene(hero, place, mode)
    const count = s.target
    const hint =
      s.mode === 'dodge'
        ? '躲开障碍，坚持 ' + s.seconds + ' 秒。'
        : s.mode === 'movie'
          ? ''
          : (s.mode === 'catch' ? '接住' : '找到') + count + ' 个闪光的宝物，就能拿到下一条线索！'
    s.objects = s.objects.filter(o => o.role !== 'friend')
    const guidePiece = piece('friend', guide.image, { x: 72, y: mode === 'catch' ? 79 : 36 })
    guidePiece.line =
      i === 0 ? '陪我出发吧！' : last ? '谢谢你！' : pick(['看，前面有亮光！', '我们快到啦！', '跟着风走吧！'])
    s.objects.push(guidePiece)
    s.title =
      i === 0
        ? guide.name + '的心愿'
        : last
          ? '约定的地方'
          : places[place] + pick(['的邀请', '的线索', '历险记', '的秘密'])
    s.intro =
      (i === 0
        ? guide.name + '说，它' + guide.wish + '。'
        : last
          ? '我们终于到了' + places[place] + '。'
          : pick(['一阵好闻的风把我们吹到了', '沿着闪闪发光的脚印，我们来到', '翻开地图，下一站是']) +
            places[place] +
            '！') + hint
    s.finish = last
      ? guide.goal
      : pick(['地上画着一串箭头，跟上去看看！', '一张小纸条从口袋里探出头来。', '我们在地图上又盖了一枚章！'])
    if (mode === 'movie') {
      const line = last ? '这就是我们要找的地方！' : i === 0 ? '让我来帮你吧！' : guidePiece.line
      s.steps = [
        step(pick(['walk', 'jump', 'glide'] as const), line, 46, 61),
        step(pick(['dance', 'spin', 'jump'] as const), last ? guide.goal : '会不会就在那边？', 63, 52),
        step(last ? 'dance' : 'glide', last ? '下次再一起旅行吧！' : '出发，去下一站！', last ? 46 : 80, 64),
      ]
    }
    scenes.push(reward(s))
  }
  if (type === 'join') {
    const [first, left, right, finale] = scenes
    first.finish = '前面有两条小路，我们约好在' + places[finale.place] + '会合。'
    first.exits = [left, right].map(s => ({ label: '去' + places[s.place], to: s.id }))
    for (const s of [left, right]) {
      s.exits = [{ label: '去' + places[finale.place] + '会合', to: finale.id }]
      s.finish = '这条路走通啦！去看看另一边的朋友到了没有。'
    }
  }
  return { scenes }
}
