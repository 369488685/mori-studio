/** Deterministic, private Chinese story builder. Preserve unfamiliar words as
 * narration. Never silently send them to a model or invent executable code. */
import { blank, changeMode, freshPoint, makeScene, piece, step } from './author'
import {
  biomes,
  bound,
  items,
  keys,
  places,
  type Beat,
  type Magic,
  type Scene,
  type Setting,
  type Source,
  type Story,
} from './model'
import { planPlot, readEnding } from './plot'
import { newId, type Thing } from '../engine'
import {
  aliases,
  climates,
  digits,
  dodge,
  gestures,
  match,
  normalize,
  num,
  number,
  parts,
  prop,
  quote,
} from './words'
function splitPlain(text: string, pattern: RegExp) {
  const hidden = text.replace(quote, q => '·'.repeat(q.length))
  const chunks: string[] = []
  let start = 0
  for (const match of hidden.matchAll(new RegExp(pattern.source, 'g'))) {
    chunks.push(text.slice(start, match.index))
    start = match.index! + match[0].length
  }
  return [...chunks, text.slice(start)].map(t => t.trim()).filter(Boolean)
}
function beats(text: string, scene: Scene, actors: Thing[]): Beat[] {
  const bits = splitPlain(text, /[。；;，,！!]|接着|再(?=跳|飞|转|去|往|走|跑|睡|游|说)/)
  if (bits.length > 10) throw Error('这一幕的动作有点多，用「然后」拆成两幕试试。')
  // Only the subject at the start of a direction can take the stage.
  // A name inside dialogue, or the destination of a walk, is not the speaker.
  const names: { name: string; source: Source | null }[] = [
    { name: '我', source: null },
    { name: '主角', source: null },
    ...actors.map(a => ({
      name: a.name,
      source: a.id === scene.hero ? null : a.kind === 'doodle' ? (('@' + a.id) as Source) : ('momo' as const),
    })),
    ...aliases,
    ...keys(items).map(source => ({ name: items[source], source })),
  ]
  names.sort((a, b) => b.name.length - a.name.length)
  const objects = [...scene.objects]
  let last: string | undefined
  const story = bits.map((part, i) => {
    const phrase = part.replace(quote, '').trim()
    const who = names.find(
      ({ name }) =>
        name &&
        phrase.startsWith(name) &&
        /^(?:再|先|也|往|向|在|走|跑|跳|蹦|唱|说|问|喊|答|回|飞|游|飘|转|睡|躺|滚|旋转|起舞|左|右|[：:])/.test(
          phrase.slice(name.length).trim(),
        ),
    )
    let actor = !who && /^(?:再|说|问|喊|答)/.test(phrase) ? last : undefined
    if (who?.source) {
      let friend = objects.find(o => o.source === who.source)
      if (!friend && objects.length < 32) {
        friend = piece('friend', who.source, freshPoint({ ...scene, objects }))
        objects.push(friend)
      }
      if (!friend) throw Error('这一幕已经有好多伙伴了，用「然后」另开一幕吧。')
      actor = friend.id
    }
    last = actor
    const action = who ? phrase.slice(who.name.length) : phrase
    const pose = match(action, gestures) || 'walk'
    const x = /左/.test(action)
      ? 19
      : /右/.test(action)
        ? 81
        : /中间|中央/.test(action)
          ? 50
          : [51, 76, 42, 23][i % 4]
    const y = /上方|天上|天空|飞到/.test(action) ? 28 : pose === 'glide' ? 41 : pose === 'jump' ? 59 : 72
    const line = part.match(quote)?.[0].slice(1, -1) || part
    return {
      ...step(pose, line.slice(0, 90), x, y),
      ...(actor && { actor }),
      duration: bound(number(action, '秒') || 3, 1, 20),
    }
  })
  scene.objects = objects
  return story.length ? story : [step()]
}
function countProps(scene: Scene) {
  const list = scene.objects.filter(o => o.role !== 'prize'),
    prizes = scene.objects.filter(o => o.role === 'prize')
  if (scene.mode !== 'find' || !prizes.length) return scene
  // Keep placements from a child's drawing. New pieces only fill empty slots.
  const objects = [...list, ...prizes.slice(0, Math.max(1, scene.target))]
  while (objects.length < 32 && objects.length - list.length < Math.min(8, scene.target)) {
    objects.push(piece('prize', prizes[0].source, freshPoint({ ...scene, objects })))
  }
  return { ...scene, objects }
}
function direct(s: Scene, text: string, actors: Thing[], make = false): Scene {
  const v = parts(text.replace(quote, ''), actors)
  const place = v.place || s.place
  const mode = v.mode || s.mode
  let next = changeMode({ ...s, place }, mode)
  if (place === 'dream' && v.biome) next.biome = v.biome
  if (!make && v.place && s.place !== v.place) next.weather = blank(s.hero, place).weather
  if (v.weather) next.weather = v.weather
  if (v.effect) next.effect = v.effect
  if (v.target) next.target = bound(v.target, 1, 30)
  if (v.seconds) next.seconds = bound(v.seconds, 5, 120)
  if (v.lives) next.lives = bound(v.lives, 1, 9)
  if (/慢一点|慢些|放慢|变慢|简单|减速/.test(text)) next.speed = 1
  else if (/加速|快点|快一点|快些|变快|困难/.test(text)) next.speed = 3
  else if (/中速|正常速度/.test(text)) next.speed = 2
  const safe = /不要障碍|不要危险|去掉障碍|取消障碍|不躲|不用躲|不要躲|移除障碍/.test(text)
  const alt = text.split(/换成|改成|变成/).at(-1)!
  const replacement =
    v.prize || (!make && alt !== text && !v.place && !v.danger ? prop(alt, actors) : undefined)
  if (safe && mode !== 'dodge') next.objects = next.objects.filter(o => o.role !== 'danger')
  else if (v.danger && !next.objects.some(o => o.role === 'danger') && next.objects.length < 32)
    next.objects = [...next.objects, piece('danger', v.danger, freshPoint(next))]
  next.objects = next.objects.map(o =>
    o.role === 'prize' && replacement
      ? { ...o, source: replacement }
      : o.role === 'danger' && v.danger
        ? { ...o, source: v.danger }
        : o,
  )
  if (
    mode === 'movie' &&
    (make || match(text.replace(quote, ''), gestures) || v.mode === 'movie' || /[说喊问答][：:“「"]/.test(text))
  )
    next.steps = beats(text, next, actors)
  if (!make && next.mode === 'movie' && v.seconds)
    next.steps = next.steps.map(b => ({ ...b, duration: bound(v.seconds!, 1, 20) }))
  return countProps(next)
}
export function reviseScene(scene: Scene, text: string, actors: Thing[]): Scene {
  const command = normalize(text)
  const statement = command.match(
    /(?:结局|结尾(?:旁白)?|台词|开场旁白|旁白)(?:改为|换成|改成|是|为|[:：])?\s*(.+)/,
  )
  const end = statement && /^(结局|结尾)/.test(statement[0])
  const line = statement && !end
  const action = (statement ? command.slice(0, statement.index) : command).replace(/[,，。 ]+$/, '')
  const [opening, closing] = splitDirection(action)
  const staged = planPlot(scene, actors, { opening, ending: closing || scene.finish })
  const meeting = !!(staged.partner && staged.scene.meet)
  const next = meeting ? staged.scene : action ? direct(scene, action, actors) : { ...scene }
  if (meeting) {
    next.intro = opening.slice(0, 200)
    if (closing) next.finish = closing.slice(0, 120)
  }
  if (statement) {
    const words = statement[1].replace(/^[「“"]|[」”"]$/g, '').trim()
    if (end) {
      next.finish = words.slice(0, 120)
      if (
        !statement[0].startsWith('结尾旁白') &&
        (meeting || next.meet || next.finale || /一起|手拉手|手牵手/.test(words))
      ) {
        const result = planPlot(next, actors, { opening: '', ending: words, keep: true })
        if (!result.issue) Object.assign(next, result.scene)
      }
    } else if (statement[0].startsWith('台词') && next.mode === 'movie')
      next.steps = next.steps.map((v, i) => (i === 0 ? { ...v, line: words.slice(0, 90) } : v))
    else next.intro = words.slice(0, 200)
  }
  // Preserve custom narration and adapt an explicit numeric objective when possible.
  if (!line && scene.target !== next.target)
    next.intro = next.intro.replace(new RegExp(num + '(?=\\s*[颗个只朵枚块条片])'), String(next.target))
  if (JSON.stringify(next) === JSON.stringify(scene))
    throw Error('我还没有读懂这次修改。试试「换成海底，接住 6 颗珍珠」，也可以直接点场景和玩法。')
  return next
}
// Only create a law for explicit conditions. A quoted line is a literal.
export function spokenRule(input: string, s: Scene, actors: Thing[]): Magic | undefined {
  const data = normalize(input).replace(/\s/g, '')
  const parts = data.match(/^(?:如果|当)?(.+?)(?:时[，,]?|后[，,]?|[，,])?(?:就|才|会|让主角|则)(.+)$/)
  if (!parts || /不能|不要|取消|不再|不许/.test(parts[1])) return
  const [, when, then] = parts
  const m: Magic = { id: newId(), when: 'begin', then: 'weather', n: 1, sky: 'clear', line: '', enabled: true }
  const seconds = number(when, '秒')
  const nth = when.match(new RegExp('第' + num))
  if (/点击|点一下|点点|轻点|按下/.test(when)) {
    m.when = 'tap'
    const src = prop(when, actors)
    const obj = s.objects.find(o => o.source === src)
    if (obj) m.object = obj.id
    else if (!/道具|任意/.test(when)) return
  } else if (seconds) m.when = 'time'
  else if (nth && /动作|台词/.test(when)) m.when = 'beat'
  else if (nth || /集齐|收到|捡到|找齐|收集|吃到|接到|接住|拿到/.test(when)) {
    m.when = nth || number(when, '[颗个朵片只条块枚分]') ? 'score' : 'collect'
  } else if (/碰到|碰见|遇见|遇到|撞到|碰上|摸到|碰了|见到/.test(when)) {
    const src = prop(when, actors)
    const obj = src && s.objects.find(o => o.source === src)
    if (obj && obj.role !== 'decoration') {
      m.object = obj.id
      m.when = obj.role === 'friend' ? 'meet' : obj.role === 'danger' ? 'hit' : 'collect'
    } else if (/障碍/.test(when)) m.when = 'hit'
    else if (/伙伴|朋友/.test(when)) m.when = 'meet'
    else if (/宝物/.test(when)) m.when = 'collect'
    else return
  } else if (!/一开始|刚开始|开场|开始时/.test(when)) return
  m.n = bound(seconds ?? (nth ? digits(nth[1]) : number(when, '[颗个朵片只条块枚分]') || 1), 1, 120)
  const sky = match(then, climates)
  const gift = then.match(
    /^(?:获得|拿到|得到|送给我|送我|送出|收下|给我)(?:一把|一颗|一朵|一张|一个)?[「“"]?([^,，。！？!」”"]{1,18})/,
  )
  if (gift) {
    m.then = 'gift'
    m.gift = gift[1]
  } else if (/说|喊/.test(then)) {
    m.then = 'say'
    m.line = (then.match(quote)?.[0].slice(1, -1) || then.split(/说|喊/).at(-1) || '').slice(0, 60)
  } else if (/彩虹/.test(then)) m.then = 'rainbow'
  else if (/保护|护盾|无敌/.test(then)) m.then = 'shield'
  else if (/加血|加.*心|回.*血|加.*命/.test(then)) m.then = 'heal'
  else if (/变大|长大|长高/.test(then)) m.then = 'grow'
  else if (/变小|缩小/.test(then)) m.then = 'shrink'
  else if (/变慢|慢下来|慢动作/.test(then)) m.then = 'slow'
  else if (/结束|结局/.test(then)) m.then = 'finish'
  else if (sky) m.sky = sky
  else return
  return m
}
function interact(s: Scene, clauses: string[], actors: Thing[]): Scene {
  const next: Scene = { ...s, magic: [], mode: 'explore' }
  let need = ''
  for (const clause of clauses) {
    const [action, result] = clause.split(/就|才|会|则/)
    if (!result) {
      const guard = clause.match(/^(?:如果)?(?:背包里有|有了|带着|拿着|先有)(.+?)(?:时|后)?$/)
      if (guard) need = guard[1].trim().slice(0, 18)
      continue
    }
    const tap = action.match(/(?:点击|点一下|轻点|点点|按下)(.+)/)
    if (tap) {
      const source = prop(tap[1], actors)
      if (source && !next.objects.some(o => o.source === source) && next.objects.length < 32)
        next.objects.push(piece('friend', source, freshPoint(next)))
    }
    const spell = spokenRule(clause, next, actors)
    if (!spell || next.magic!.length >= 12) continue
    if (need) spell.need = need
    need = ''
    next.magic!.push(spell)
    if (spell.then === 'gift') next.goal = spell.gift
  }
  if (!next.objects.length) {
    const object = prop(clauses[0] || '', actors)
    if (object) next.objects.push(piece('friend', object, { x: 65, y: 43 }))
  }
  return next
}
const separator = /\n+|[；;]|(?:然后|接着|之后|随后|下一幕|最后|再去|再到|再来)(?:[，,、:：])?/
const cuts = (text: string) =>
  splitPlain(text, separator)
    .map(t => t.replace(/^[,，、。]|[,，、。]$/g, '').trim())
    .filter(Boolean)
// A short ending in the same sentence belongs to this meeting.
function splitDirection(text: string): [string, string] {
  const clauses = splitPlain(text, /[，,。！!]|然后|最后|接着/)
  const last = clauses.at(-1) || ''
  if (clauses.length > 1 && readEnding(last)) return [clauses.slice(0, -1).join('，'), last]
  return [text, '']
}
function act(segments: string[], hero: string, actors: Thing[], fallback: Setting): Scene[] {
  let prev = fallback
  const scenes = segments.map((chunk, i) => {
    if (chunk.length > 200) throw Error('一幕的旁白最多 200 字，用「然后」或换行分成几幕吧。')
    const phrases = splitPlain(chunk, /[，,。]/)
    const [base, ...conditions] = phrases
    const rules = conditions.filter(part =>
      /^(?:当|如果|过了|第|每次|碰到|遇见|捡到第|接住第|收到第).+(?:就|才|会|让主角|则).+/.test(part),
    )
    const script = rules.length ? [base, ...conditions.filter(c => !rules.includes(c))].join('，') : chunk
    const info = parts(script.replace(quote, ''), actors)
    const commands = actors
      .reduce((t, a) => (a.name ? t.replaceAll(a.name, '主角') : t), chunk.replace(quote, ''))
      .replaceAll('小点点', '主角')
    if (/点一下|点击|点点|轻点|按下/.test(commands)) info.mode = 'explore'
    const [opening, closing] = splitDirection(script)
    if (!info.mode || info.mode === 'find') {
      const plot = planPlot({ ...blank(hero, prev), intro: opening, finish: closing }, actors)
      if (plot.scene.meet) {
        const scene = plot.scene
        scene.title = places[scene.place] + ' · 新朋友'
        scene.magic = rules
          .map(line => spokenRule(line, scene, actors))
          .filter((m): m is Magic => !!m)
          .slice(0, 12)
        prev = scene.place
        return scene
      }
    }
    const mode = info.mode || 'movie',
      place = info.place || prev
    prev = place
    const made = mode === 'movie' ? blank(hero, place) : makeScene(hero, place, mode)
    if (info.biome && place === 'dream') made.biome = info.biome
    if (mode !== 'movie') {
      made.weather = blank(hero, place).weather
      made.effect = 'hearts'
      made.target = 3
      made.seconds = 10
    }
    const title =
      mode === 'movie' && chunk.length <= 18
        ? chunk
        : (place === 'dream' ? biomes[made.biome ?? 'valley'] : places[place]) +
          ' · ' +
          { find: '寻宝', catch: '接宝物', dodge: '大冒险', movie: '小剧场', explore: '自由互动' }[mode]
    made.objects = made.objects.filter(
      o =>
        o.role === 'prize' || (o.role === 'danger' && (mode === 'dodge' || info.danger || dodge.test(chunk))),
    )
    const friend = script.replace(quote, '').split(/遇到|看见|遇见|帮助|碰见|和|跟/)[1]
    const pal = friend && prop(friend, actors)
    if (pal) made.objects.push(piece('friend', pal, { x: 74, y: 47 }))
    made.intro = chunk.slice(0, 200)
    made.finish =
      segments.length > i + 1
        ? '继续出发吧！'
        : mode === 'movie'
          ? chunk.slice(-120)
          : '成功了！这段故事由你创造。'
    made.title = title.slice(0, 48)
    if (mode === 'movie') made.start = { x: 24, y: 70 }
    if (mode === 'explore') {
      const stage = interact(made, phrases, actors)
      stage.weather = match(base?.split(/就|会/)[0] || '', climates) || blank(hero, place).weather
      return stage
    }
    const scene = direct(made, script, actors, true)
    if (scene.mode === 'find' && scene.target === 3 && !scene.objects.some(o => o.role !== 'prize')) {
      // A triangle gives each reward its own approach from the starting point.
      const corners = [
        { x: 25, y: 42 },
        { x: 54, y: 28 },
        { x: 78, y: 63 },
      ]
      scene.objects = scene.objects.map((o, i) => ({ ...o, ...corners[i] }))
    }
    scene.magic = rules
      .map(line => spokenRule(line, scene, actors))
      .filter((m): m is Magic => !!m)
      .slice(0, 12)
    if (!info.prize && (mode === 'find' || mode === 'catch') && actors.length > 1) {
      const custom = actors.find(a => a.kind === 'doodle' && chunk.includes(a.name))
      if (custom && custom.id !== hero)
        scene.objects = scene.objects.map(o =>
          o.role === 'prize' ? { ...o, source: ('@' + custom.id) as Source } : o,
        )
    }
    return scene
  })
  return scenes
}

export function compose(text: string, hero: string, actors: Thing[], fallback: Setting): Story {
  const cleaned = normalize(text)
  if (!cleaned) throw Error('先讲讲你想做的故事吧。')
  const alternatives = splitPlain(
    cleaned,
    /(?:或者|或是|还是去|也可以去|第二条路|第三条路|分支[二三23BＣC])[,，:：]?/,
  )
  const parts = cuts(alternatives[0] || '')
  if (
    parts.length > 1 &&
    /遇到|遇见|碰见|认识|结识/.test(parts.at(-2)!) &&
    /^(?:我们|他们|它们|她们|一起|手拉手|手牵手|牵手|结伴)/.test(parts.at(-1)!) &&
    readEnding(parts.at(-1)!)
  ) {
    const closing = parts.pop()!
    parts[parts.length - 1] += '，' + closing
  }
  if (!parts.length) throw Error('先讲讲故事是怎么开始的吧。')
  const branches: string[][] = []
  if (alternatives.length > 1) {
    const line = parts.pop()!
    const pieces = splitPlain(line, /(?:可以选择|选择去|第一条路|分支[一1A]|要么|[,，。]去)[:：]?/)
    if (pieces.length > 1) parts.push(...pieces.slice(0, -1))
    const first = pieces.at(-1) || line
    if (!parts.length) {
      const fallbackParts = splitPlain(first, /[。！!，,]/)
      if (fallbackParts.length > 1) parts.push(...fallbackParts.slice(0, -1))
      branches.push([fallbackParts.at(-1) || first])
    } else branches.push([first])
    if (!parts.length) parts.push('站在岔路口，我会选哪条路呢？')
    for (const route of alternatives.slice(1)) branches.push(cuts(route))
  }
  if (branches.length > 3 || branches.some(b => !b.length))
    throw Error('一次可以连两条或三条路，每条路都要写上想去哪里。')
  if (parts.length + branches.flat().length > 12) throw Error('一次可以写 12 幕，试试把几句放在同一幕。')
  const scenes = act(parts, hero, actors, fallback)
  if (branches.length) {
    const hub = scenes.at(-1)!
    hub.finish = '接下来，你想走哪条路？'
    for (const branch of branches) {
      const path = act(branch, hero, actors, hub.place)
      const lead = branch[0].replace(/^[一二三]、/, '')
      const label = (splitPlain(lead, /[，,。！!]/)[0] || lead).slice(0, 30)
      hub.exits.push({ label, to: path[0].id })
      path.at(-1)!.exits = [{ label: '故事结束', to: 'end' }]
      scenes.push(...path)
    }
  }
  return { scenes }
}
