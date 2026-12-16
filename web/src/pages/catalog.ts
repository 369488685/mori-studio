import Ajv from 'ajv'
import type { Artifact, RecordData } from '../types'
import type { WorldData, Law } from '../world/engine'
import raw from '../generated/pages.json?raw'

type Catalog = {
  templates: Record<string, Artifact>
  plans: Record<string, string[]>
  replay: Artifact[]
  runtime: { main: string; store: string }
  worlds: Record<string, WorldData>
  schema: object
  artifact: object
  events: [string, Law['when']][]
  actions: [string, Law['then']][]
}
export const catalog: Catalog = JSON.parse(raw)
const ajv = new Ajv({ strict: false, useDefaults: true, ownProperties: true })
const checkWorld = ajv.compile<WorldData>(catalog.schema)
const checkApp = ajv.compile<Artifact>(catalog.artifact)
const unique = (v: { id: string }[]) => new Set(v.map(x => x.id)).size === v.length
export function verifyWorld(w: WorldData) {
  if (!checkWorld(w)) throw Error('请检查绘本格式或画作大小。' + (checkWorld.errors?.[0]?.instancePath || ''))
  const actors = new Set(w.things.filter(t => t.kind === 'momo' || t.kind === 'doodle').map(t => t.id))
  const base = w.things.filter(t => t.kind === 'momo')
  if (
    base.length !== 1 ||
    base[0].id !== 'momo' ||
    !unique(w.things) ||
    !unique(w.rules) ||
    w.things.some(
      t => (t.kind === 'doodle') !== !!t.image || (t.look === 'doll') !== !!t.doll || (t.doll && !t.original),
    ) ||
    w.rules.some(r => !actors.has(r.target))
  )
    throw Error('绘本里的角色或法则有误。')
  const scenes = w.story?.scenes || []
  if ((w.mode === 'story' && !scenes.length) || !unique(scenes) || scenes.some(s => s.id === 'end'))
    throw Error('请检查故事里的场景。')
  let size = w.things.reduce((n, t) => n + (t.image || '').length + (t.original || '').length, 0)
  for (const [i, s] of scenes.entries()) {
    s.exits ??= []
    s.magic ??= []
    s.steps.forEach(b => (b.path ??= []))
    size += s.painting.length
    const after = new Set(scenes.slice(i + 1).map(scene => scene.id))
    const objects = new Set(s.objects.map(o => o.id))
    const friends = new Set(s.objects.filter(o => o.role === 'friend').map(o => o.id))
    if (
      !actors.has(s.hero) ||
      !unique(s.objects) ||
      !unique(s.magic) ||
      s.objects.some(o => o.source.startsWith('@') && !actors.has(o.source.slice(1))) ||
      s.steps.some(b => b.actor && !objects.has(b.actor)) ||
      (s.meet && (s.mode !== 'explore' || s.goal?.trim() || !friends.has(s.meet))) ||
      (s.finale?.friend && !friends.has(s.finale.friend)) ||
      s.exits.some(e => e.to !== 'end' && !after.has(e.to)) ||
      s.magic.some(
        m => (m.object && !objects.has(m.object)) || (m.then === 'portal' && (!m.to || !after.has(m.to))),
      )
    )
      throw Error('请检查第 ' + (i + 1) + ' 幕的角色、道具或分支。')
  }
  if (size > 2500000) throw Error('画作已满，请移走不用的背景或角色。')
  return w
}

export function verifyApp(a: Artifact) {
  if (!checkApp(a)) throw Error('请检查应用设置。' + (checkApp.errors?.[0]?.instancePath || ''))
  if (
    Object.values(a.images || {}).reduce((n, b) => n + b.length, 0) > 2000000 ||
    Object.entries(a.images || {}).some(
      ([name, url]) =>
        !/^[\p{L}\p{N}_-]{1,32}$/u.test(name) ||
        !/^data:image\/(?:webp|jpeg|png);base64,[a-zA-Z0-9+/=]{10,520000}$/.test(url),
    )
  )
    throw Error('请使用有效的本地图片，并检查素材大小。')
  verifyData(a.initial, a)
}
export function verifyData(data: RecordData, app: Artifact) {
  if (
    !data ||
    Array.isArray(data) ||
    typeof data !== 'object' ||
    new Blob([JSON.stringify(data)]).size > 1048576
  )
    throw Error('请使用 1 MB 内的 JSON 对象。')
  for (const rule of app.constraints || []) {
    const [key, sub] = rule.field.split('[].')
    if (sub && !rule.required && data[key] == null) continue
    const rows = sub ? data[key] : [data]
    if (!Array.isArray(rows)) throw Error(key + ' 必须是列表')
    const seen = new Set()
    for (const row of rows) {
      const v = row?.[sub || key]
      if (v == null && !rule.required) continue
      if (v == null) throw Error('请填写 ' + rule.field)
      if ((Array.isArray(v) ? 'list' : typeof v) !== rule.kind)
        throw Error(rule.field + ' 应为 ' + rule.kind + ' 类型')
      const n = typeof v === 'number' ? v : v.length
      if (rule.minimum != null && n < rule.minimum) throw Error(rule.field + ' 不得小于 ' + rule.minimum)
      if (rule.maximum != null && n > rule.maximum) throw Error(rule.field + ' 不得大于 ' + rule.maximum)
      if (rule.unique && seen.has(v)) throw Error(rule.field + ' 不能重复')
      seen.add(v)
    }
  }
}
const digit = (s: string) => '零一二三四五六七八九'.indexOf(s)
function seconds(token: string) {
  if (/^\d+$/.test(token)) return Number(token)
  const s = token.replace('两', '二')
  if (s.length === 1 && s !== '十') return digit(s)
  if (!/^[一二三四五六七八九]?十[一二三四五六七八九]?$/.test(s)) return 0
  const [a, b] = s.split('十')
  return (a ? digit(a) : 1) * 10 + (b ? digit(b) : 0)
}
function action(s: string) {
  return catalog.actions
    .map(([pattern, value]) => ({ at: s.search(new RegExp(pattern)), value }))
    .filter(m => m.at >= 0)
    .sort((a, b) => a.at - b.at)[0]?.value
}
export function interpret(text: string, target: string): Law {
  const s = text.replace(/\s/g, '')
  const problem = Error('我还没读懂，试试「吃到胡萝卜就变小」或用图标拼法则。')
  if (/不要|取消|不许|别再|停止|不再|不想|禁止/.test(s)) throw problem
  const timer = s.match(/^.*?每(?:隔|过)?([0-9零一二两三四五六七八九十]{1,3})秒/)
  if (timer) {
    const n = seconds(timer[1]),
      then = action(s.slice(timer[0].length))
    if (n >= 2 && n <= 120 && then) return { when: 'timer', seconds: n, then, target }
    throw problem
  }
  const candidates = catalog.events.flatMap(([pattern, when]) => {
    const match = new RegExp(pattern).exec(s)
    if (!match) return []
    const then = action(s.slice(match.index + match[0].length))
    return then ? [{ index: match.index, rule: { when, then, seconds: 10, target } }] : []
  })
  if (candidates.length) return candidates.sort((a, b) => a.index - b.index)[0].rule
  const then = action(s)
  if (!then || /如果|就|吃到|吃了|每隔|的时候/.test(s)) throw problem
  return { when: 'now', then, seconds: 10, target }
}
