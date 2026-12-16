/** Compile a single opening + ending without touching the live story.
 * The creator can preview the proposal first, or keep both fields as narration. */
import type { Thing } from '../engine'
import { changeMode, freshPoint, piece } from './author'
import {
  animals,
  bound,
  items,
  keys,
  objective,
  places,
  skies,
  sourceName,
  seeded,
  finaleName,
  type Finale,
  type Scene,
  type Piece,
  type Source,
} from './model'
import { aliases, climates, match, normalize, parts, quote, where } from './words'

function plain(text: string) {
  return normalize(text)
    .replace(quote, '')
    .replace(/\s+/g, '')
    .split(/[。！？；，,;!?\n]/)
    .filter(
      part => !/(不要|别再|不想|不许|不再|没能|没有|没遇|不去|别去|不回|不用|不跟|不和|不需要|取消)/.test(part),
    )
    .join('，')
}

const together =
  /手拉手|手牵手|肩并肩|牵着|拉着|结伴|一起|一块|两个|俩|大家|我们|它们|他们|她们|相拥|拥抱|抱一抱|抱抱/
const encounter =
  /(?:遇见|遇到|碰见|碰到|见到|认识|邂逅|结识|看到|看见|迎接|救出|帮助|救了|遇上|偶遇|交朋友|出现了|来了|有一只)(?:了)?([^，。！？；:：]+)/
const companion =
  /(?:跟|和|带着|牵着|拉着|陪着|陪)([^，。！？；:：]+?)(?:一起|手牵手|手拉手|一块|去|回家|玩|做朋友|跳舞|散步|出发|$)/
const search = /(?:找到|寻找|去找|找)([^，。！？；:：]+)/
const motionWords: [RegExp, Finale['action']][] = [
  [
    /(?:回|回到|回了|回到自己的|回到温暖的|回到了|回到它的|赶回|送.{0,6}回)(?:家|小屋|木屋|小木屋)(?!的路|的方向|的办法)|回去睡觉|回到屋里/,
    'home',
  ],
  [/跳舞|舞蹈|起舞|扭一扭|舞会/, 'dance'],
  [/拥抱|抱一抱|抱抱|抱在一起|相拥/, 'hug'],
  [/转圈|旋转|转个圈/, 'spin'],
  [/跳起来|跳一下|跳一跳|蹦|欢呼|跳高|跳到/, 'jump'],
  [/睡觉|入睡|睡着|睡了|睡去|睡下|打盹/, 'sleep'],
  [/飞走|飞到|飞上|飞向|飞起来|飞翔|飞过|飞天|飞回|升空|飞了起来|起飞|游走/, 'glide'],
  [/牵手|手拉手|手牵手|肩并肩|散步|并排走|一起走|一起出发/, 'walk'],
]
function actorNamed(text: string, scene: Scene, actors: Thing[], allowProps = true): Source | undefined {
  const drawn = actors
    .filter(t => t.kind === 'doodle' && t.id !== scene.hero && t.name && text.includes(t.name))
    .sort((a, b) => b.name.length - a.name.length)[0]
  if (drawn) return ('@' + drawn.id) as Source
  const names = [
    ...aliases,
    ...keys(items)
      .filter(k => !(k in animals) && (allowProps || ['momo', 'fish', 'snowman', 'jelly'].includes(k)))
      .map(source => ({ source, name: items[source] })),
  ]
  const candidate = names
    .filter(a => text.includes(a.name))
    .sort((a, b) => text.indexOf(a.name) - text.indexOf(b.name) || b.name.length - a.name.length)[0]
  if (candidate?.source === 'momo' && scene.hero === 'momo') return
  return candidate?.source
}
function friendCue(text: string, scene: Scene, actors: Thing[]) {
  const direct = encounter.exec(text)?.[1] || companion.exec(text)?.[1]
  const wanted = search.exec(text)?.[1]
  const word = direct || (wanted && !/^[二两三四五六七八九十2-9\d]/.test(wanted) ? wanted : '')
  if (!word) return {}
  const phrase = word.split(
    /然后|接着|一起|我们|说(?!话的)|并且|并|再去|收集|接住|躲开|正在|走过来|在这里|打招呼/,
  )[0]
  const source = actorNamed(phrase, scene, actors, !!direct)
  if (source) return { source }
  const title = phrase
    .replace(/^(?:一?[位只个条头名]|了)+/, '')
    .split('的')
    .at(-1)
    ?.replace(/[啦啊呢吧了]$/, '')
  if (
    direct &&
    title &&
    title.length <= 12 &&
    !/^(?:谁|朋友|伙伴|我|主角|新朋友|大家|什么|它|他|她|你|障碍|道具)/.test(title) &&
    !actors.some(a => title === a.name)
  )
    return { missing: title }
  return {}
}
function entryPoint(s: Scene) {
  // Keep actors low on the stage and a playable distance apart, including when
  // the hero has been dragged to a different starting point.
  const spots = [55, 72, 31, 81, 19, 44].flatMap(x => [72, 59, 42, 80].map(y => ({ x, y })))
  const gap = (p: { x: number; y: number }) =>
    Math.min(
      Math.hypot(s.start.x - p.x, (s.start.y - p.y) * 0.56) - 22,
      ...s.objects.map(o => Math.hypot(o.x - p.x, (o.y - p.y) * 0.56) - o.size * 0.42 - 6),
    )
  return spots.find(p => gap(p) > 2) || spots.sort((a, b) => gap(b) - gap(a))[0]
}
function addFriend(s: Scene, src: Source) {
  const current = s.objects.find(o => o.role === 'friend' && o.source === src)
  if (current) return current
  const old = s.objects.find(
    o =>
      o.role === 'friend' &&
      o.fromPlot &&
      (o.id === s.meet || o.id === s.finale?.friend) &&
      !o.line &&
      !s.magic?.some(m => m.object === o.id) &&
      !s.steps.some(b => b.actor === o.id),
  )
  if (old) {
    const changed = { ...old, source: src }
    s.objects = s.objects.map(o => (o === old ? changed : o))
    return changed
  }
  if (s.objects.length >= 32) return
  const o = { ...piece('friend', src, entryPoint(s)), fromPlot: true, size: 18 }
  s.objects = [...s.objects, o]
  return o
}
function sameEnding(a?: Finale | null, b?: Finale | null) {
  return (
    a?.action === b?.action &&
    (a?.friend || '') === (b?.friend || '') &&
    (a?.sky || '') === (b?.sky || '') &&
    (a?.place || '') === (b?.place || '') &&
    !!a?.rainbow === !!b?.rainbow
  )
}
export function readEnding(text: string) {
  const end = plain(text)
  const action = motionWords.find(([re]) => re.test(end))?.[1]
  const sky = match(end, climates)
  const place =
    /(?:来到|去|飞到|到达|到了|回到|走到|进入|跑到|跳到|飞向|游到|回到|前往|换成|穿过|到)(?!家)/.test(end)
      ? match(end, where)
      : undefined
  const rainbow = /彩虹/.test(end) && !/彩虹小镇/.test(end)
  if (!action && !sky && !place && !rainbow) return
  return { action: action || 'still', sky: sky ?? null, place: place ?? null, rainbow }
}
export type PlotRequest = { keep?: boolean; opening?: string; ending?: string }
export function planPlot(scene: Scene, actors: Thing[], options: PlotRequest = {}) {
  const intro = plain(options.opening ?? scene.intro)
  const end = plain(options.ending ?? scene.finish)
  const cue = friendCue(intro, scene, actors)
  const outro = readEnding(end)
  const endCue = outro ? friendCue(end, scene, actors) : {}
  const source = cue.source || endCue.source
  const missing = cue.missing || endCue.missing
  const v = parts(
    intro,
    actors.filter(a => a.id !== scene.hero),
  )
  let next = { ...scene }
  const notes: string[] = []
  if (v.place && (v.place !== next.place || (v.biome && v.biome !== next.biome))) {
    next.place = v.place
    if (v.biome) next.biome = v.biome
    notes.push(places[next.place])
  }
  if (v.weather && v.weather !== next.weather) {
    next.weather = v.weather
    notes.push(skies[v.weather])
  }
  const pal = source ? addFriend(next, source) : undefined
  const full = !!source && !pal
  if (pal && !scene.objects.includes(pal)) notes.push(sourceName(pal.source, actors) + '登场')
  const collect =
    (v.mode === 'find' || v.mode === 'catch') &&
    v.prize &&
    !(cue.source === v.prize && !/收集|集齐|找齐|接住/.test(intro))
  const avoid = v.mode === 'dodge' && (v.danger || v.seconds)
  const meet = !!(cue.source && pal && !collect && !avoid && !/动画|短片|电影|表演/.test(intro))
  const before = objective(scene, actors)
  const random = seeded(scene.seed)
  if (!options.keep) {
    if (meet && pal) {
      next = { ...next, mode: 'explore', meet: pal.id, goal: '' }
    } else if ((collect || avoid) && v.mode) {
      next = changeMode(next, v.mode)
      if (collect && v.prize) {
        const target = bound(v.target || next.target, 1, 30)
        next.target = target
        next.objects = next.objects.map(o =>
          o.role === 'prize' && o.source !== v.prize ? { ...o, source: v.prize! } : o,
        )
        if (v.mode === 'find' && target !== scene.target) {
          // Keep hand-placed objects and their rules. The player can replenish
          // prizes beyond the visible set as usual.
          let count = next.objects.filter(o => o.role === 'prize').length
          while (count++ < Math.min(8, target) && next.objects.length < 32)
            next.objects.push(piece('prize', v.prize, freshPoint(next, random)))
        }
        if (v.effect) next.effect = v.effect
      }
      if (avoid && v.seconds) next.seconds = bound(v.seconds, 5, 120)
      if (v.danger) {
        if (!next.objects.some(o => o.role === 'danger') && next.objects.length < 32)
          next.objects.push(piece('danger', v.danger, freshPoint(next, random)))
        next.objects = next.objects.map(o =>
          o.role === 'danger' && o.source !== v.danger ? { ...o, source: v.danger! } : o,
        )
      }
    }
  }
  const friends = next.objects.filter(o => o.role === 'friend')
  const named = end && actorNamed(end, scene, actors, false)
  const partner =
    friends.find(o => o.source === named) || pal || friends.find(o => o.id === next.meet) || friends[0]
  const pair = together.test(end) || outro?.action === 'hug' || !!named
  const finale = outro ? { ...outro, friend: (pair && partner?.id) || null } : null
  if (
    !sameEnding(scene.finale, finale) &&
    (outro || options.ending !== undefined || !scene.finish.trim() || !!scene.finale)
  ) {
    next.finale = finale
  }
  const changeGoal = before !== objective(next, actors)
  if (changeGoal || pal) notes.push(objective(next, actors))
  if (next.finale) notes.push(finaleName(next, actors))
  else if (scene.finale && !outro) notes.push('结尾只读旁白')
  const changed =
    next.mode !== scene.mode ||
    next.place !== scene.place ||
    next.weather !== scene.weather ||
    next.biome !== scene.biome ||
    next.meet !== scene.meet ||
    next.target !== scene.target ||
    next.seconds !== scene.seconds ||
    next.effect !== scene.effect ||
    !sameEnding(next.finale, scene.finale) ||
    next.objects.length !== scene.objects.length ||
    next.objects.some((o, i) => scene.objects[i] !== o)
  const issue = missing
    ? ''
    : full
      ? '舞台上有 32 个道具了，先移走一个吧。'
      : (collect || avoid) && !options.keep && !next.objects.some(o => o.role === (avoid ? 'danger' : 'prize'))
        ? '舞台很满，给任务道具腾个地方吧。'
        : pair && outro && !partner
          ? '还少一位伙伴。试试在开场写「遇见小狐狸」。'
          : ''
  return {
    scene: next,
    notes,
    changed,
    partner: pal,
    missing,
    issue,
    allowKeep: !!(meet || collect || avoid) && (options.keep || changeGoal),
  }
}

/** Removing or reclassifying a friend must never create an impossible goal. */
export function repairCast(scene: Scene) {
  const valid = (id: string) => scene.objects.some((o: Piece) => o.id === id && o.role === 'friend')
  const next = { ...scene }
  if (next.meet && (next.mode !== 'explore' || !valid(next.meet))) next.meet = null
  if (next.finale?.friend && !valid(next.finale.friend)) next.finale = { ...next.finale, friend: null }
  return next
}
