import { openDB, type DBSchema } from 'idb'
import type { AppData, Artifact, Info, Pending, Signal, Step, Task, Version } from '../types'
import type { WorldData } from '../world/engine'
import { catalog, interpret, verifyData, verifyWorld } from './catalog'
import { build, choose, compile, read, search, sources, type Attachment } from './build'

type Payload = Artifact | WorldData
type Project = Info & { versions: Version[]; memory: string; docs: Attachment[]; pending?: Pending }
interface Workspace extends DBSchema {
  projects: { key: string; value: Project }
  versions: { key: [string, number]; value: Payload }
  data: { key: string; value: AppData }
}
const uid = () => crypto.randomUUID().replaceAll('-', '')
const now = () => new Date().toISOString()
const database = openDB<Workspace>('mori-studio-browser-v1', 1, {
  upgrade(db) {
    db.createObjectStore('projects', { keyPath: 'id' })
    db.createObjectStore('versions')
    db.createObjectStore('data')
  },
})
const info = ({ id, kind, current, cover, updated, title, archived }: Project): Info => ({
  id,
  kind,
  current,
  cover,
  updated,
  title,
  archived,
})
const stale = () => Error('另一个窗口已经保存了新版本，请刷新后再修改。')

async function get(id: string) {
  const p = await (await database).get('projects', id)
  if (!p) throw Error('此浏览器找不到这部作品。请在创建时的设备上打开。')
  return p
}
async function version(p: Project, n = p.current) {
  const v = await (await database).get('versions', [p.id, n])
  if (!v) throw Error('找不到这个版本。')
  return v
}
async function change(id: string, f: (p: Project) => void) {
  const tx = (await database).transaction('projects', 'readwrite')
  const p = await tx.store.get(id)
  if (!p) throw Error('作品已不存在。')
  f(p)
  p.updated = now()
  await tx.store.put(p)
  await tx.done
  return p
}
function draft(kind: Info['kind'], title: string, cover: string, docs: Attachment[] = []): Project {
  return {
    id: uid(),
    kind,
    title,
    cover,
    updated: now(),
    current: 0,
    archived: false,
    versions: [],
    memory: '',
    docs,
  }
}

async function save(
  project: Project,
  base: number,
  value: Payload,
  message: string,
  summary: string,
  origin: string,
  steps: Step[] = [],
  cover?: string,
) {
  const tx = (await database).transaction(['projects', 'versions'], 'readwrite')
  const projects = tx.objectStore('projects')
  const saved = await projects.get(project.id)
  if ((saved?.current || 0) !== base) throw stale()
  const p = saved || project
  if ('things' in value) {
    verifyWorld(value)
    p.cover = value.mode === 'story' ? 'set-' + value.story!.scenes[0].place : 'island'
  } else if (cover) {
    p.cover = cover
    if (!base) p.title = value.name
  }
  const v: Version = { n: base + 1, created: now(), origin, message, summary, steps }
  p.current = v.n
  p.updated = v.created
  delete p.pending
  p.versions.unshift(v)
  const versions = tx.objectStore('versions')
  await versions.add(value, [p.id, v.n])
  if (p.versions.length > 100) await versions.delete([p.id, p.versions.pop()!.n])
  await projects.put(p)
  await tx.done
  return v
}

const cancelled = new Set<string>()
const running = new Set<string>()
export async function generate(
  id: string,
  base: number,
  task: Task,
  signal: AbortSignal,
  receive: (s: Signal) => void,
) {
  const p = await get(id)
  if (p.current !== base) throw stale()
  if (task.cloud) throw Error('在线体验版仅支持浏览器本地创作。')
  if (/(?:^|[^0-9])2048\s*(?:小游戏|游戏|棋盘|$)/.test(task.prompt.trim())) {
    throw Error('2048 需要接入真实 Agent。可在完整版中选择模型后生成。')
  }
  const kind = p.current ? p.cover : choose(task)
  const run = uid()
  const steps: Step[] = []
  const docs = task.include_docs ? p.docs : []
  const refs = docs.map(d => ({ name: d.name, place: '项目资料' }))
  const step = (key: string, title: string, detail: string) => {
    if (cancelled.has(run) || signal.aborted) throw Error('本次创作已停止。')
    const s = { key, title, detail, done: true }
    steps.push(s)
    receive({ type: 'step', ...s })
  }
  running.add(run)
  try {
    receive({ type: 'start', id: run })
    if (docs.length) step('research', task.research ? '资料研究' : '参考资料', docs.map(d => d.name).join('、'))
    const plan = task.approved || catalog.plans[kind]
    step('plan', '产品规划', plan.join('。'))
    if (task.only_plan) {
      await change(id, q => {
        if (q.current !== base) throw stale()
        q.pending = { id: run, base, task, status: 'plan', outcome: { plan, refs }, steps }
      })
      receive({ type: 'plan', plan, refs })
      return
    }
    const previous = base ? ((await version(p)) as Artifact) : undefined
    if (task.team)
      step(
        'schema',
        '数据架构师',
        '持久化字段 · ' + Object.keys((previous || catalog.templates[kind]).initial).join('、'),
      )
    const code = await build(kind, task, docs, p.memory, previous)
    step('build', '应用生成', code.summary)
    step('check', '编译检查', 'JSX 编译通过，数据和定价配置有效')
    if (task.team) step('review', '验收员', code.checks.map(c => c.title).join('、'))
    const v = await save(p, base, code, task.prompt, code.summary, 'local', steps, kind)
    receive({ type: 'done', n: v.n })
  } finally {
    running.delete(run)
    cancelled.delete(run)
  }
}

async function replay() {
  const p = draft('app', '云间咖啡 · 生成回放', 'coffee')
  const codes = await Promise.all(catalog.replay.map(compile))
  for (const [i, a] of codes.entries())
    await save(
      p,
      i,
      a,
      i ? '增加总价满 50 元减 10 元的优惠。' : '一杯拿铁 25 元，可以增减数量，刷新后保留。',
      a.summary,
      '生成回放',
    )
  return info(await get(p.id))
}
async function content(p: Project, n: number) {
  const value = p.current ? await version(p, n) : null
  return {
    ...info(p),
    memory: p.memory,
    pending: p.pending,
    versions: p.versions,
    payload: value,
    files: value && 'jsx' in value ? sources(value) : {},
    documents: p.docs.map(({ id, name, size }) => ({ id, name, size })),
  }
}
async function data(p: Project, update?: AppData) {
  const tx = (await database).transaction(['versions', 'projects', 'data'], 'readwrite')
  const current = await tx.objectStore('projects').get(p.id)
  if (!current || current.current !== p.current) throw stale()
  const a = (await tx.objectStore('versions').get([p.id, p.current])) as Artifact
  const store = tx.objectStore('data')
  const state = (await store.get(p.id)) || { revision: 0, data: a.initial }
  if (!update) return state
  if (update.revision !== state.revision) throw Error('另一个窗口已更新应用数据，请重新加载。')
  verifyData(update.data, a)
  const result = { revision: state.revision + 1, data: update.data }
  await store.put(result, p.id)
  await tx.done
  return result
}

async function dispatch(path: string, init: RequestInit) {
  const method = init.method || 'GET'
  const form = init.body instanceof FormData ? init.body : null
  const body = typeof init.body === 'string' ? JSON.parse(init.body) : {}
  const [route, query] = path.split('?')
  const [section, id, what, which, last] = route.slice(1).split('/')
  const db = await database
  if (path === '/status') return { model: null, database: 'IndexedDB', retrieval: 'local' }
  if (path === '/examples/latte') return replay()
  if (section !== 'projects') throw Error('此功能需要完整服务，浏览器版可通过导出网页带走作品。')
  if (!id && method === 'GET')
    return (await db.getAll('projects')).map(info).sort((a, b) => b.updated.localeCompare(a.updated))
  if (!id || id === 'with-document') {
    const title = String(form?.get('title') || body.title || '')
      .trim()
      .slice(0, 60)
    if (body.kind === 'world') {
      const template = body.template === 'island' ? 'island' : body.template === 'blank' ? 'blank' : 'story'
      const w = body.world || structuredClone(catalog.worlds[template])
      const p = draft('world', title || (template === 'island' ? '糖果云小岛' : '我的小小宇宙'), 'island')
      await save(p, 0, w, '开启小小宇宙', '画主角，讲故事，做游戏。', 'world')
      return info(p)
    }
    const p = draft('app', title || '未命名应用', body.template || 'abstract', form ? [await read(form)] : [])
    await db.add('projects', p)
    return info(p)
  }
  const p = await get(id)
  if (!what && method === 'GET') return content(p, Number(new URLSearchParams(query).get('n')) || p.current)
  if (!what && method === 'PATCH')
    return info(
      await change(id, q => {
        if (typeof body.title === 'string') {
          if (!body.title.trim()) throw Error('作品名不能为空')
          q.title = body.title.trim().slice(0, 60)
        }
        if (typeof body.archived === 'boolean') q.archived = body.archived
        if (typeof body.memory === 'string') q.memory = body.memory.trim().slice(0, 3000)
      }),
    )
  switch (what) {
    case 'runs':
      if (last === 'cancel' && running.has(which)) cancelled.add(which)
      if (method === 'DELETE')
        await change(id, q => {
          if (q.pending?.id === which) delete q.pending
        })
      return {}
    case 'copy': {
      const copy = draft(p.kind, p.title.slice(0, 55) + ' 副本', p.cover)
      copy.memory = p.memory
      if (p.current)
        await save(copy, 0, await version(p), '从副本开始', '保留当前作品设计，使用初始数据。', 'copy')
      else await db.add('projects', copy)
      return info(copy)
    }
    case 'world':
      return save(p, body.base, body.world, body.message, '作品已保存', 'world')
    case 'interpret':
      return interpret(body.prompt, body.target)
    case 'versions': {
      if (last !== 'restore') break
      return save(
        p,
        body.base,
        await version(p, +which),
        '恢复到 v' + which,
        '从历史版本创建新版本。',
        'restore',
      )
    }
    case 'compare': {
      const { createTwoFilesPatch } = await import('diff')
      const before = sources((await version(p, +which)) as Artifact),
        after = sources((await version(p, +last)) as Artifact)
      const changes: Record<string, string[]> = {}
      for (const name in before)
        if (before[name] !== after[name]) {
          const patch = createTwoFilesPatch(
            'v' + which + '/' + name,
            'v' + last + '/' + name,
            before[name],
            after[name],
          )
          changes[name] = patch.slice(patch.indexOf('--- ')).trimEnd().split('\n')
        }
      return { changes }
    }
    case 'images': {
      const a = (await version(p)) as Artifact
      return save(
        p,
        body.base,
        await compile({ ...a, images: body.images }),
        '修改了图片素材',
        '图片已更新。',
        'edit',
      )
    }
    case 'edit':
      return save(
        p,
        body.base,
        await compile(body.code),
        body.visual ? '在预览中应用了局部修改' : '编辑了源代码',
        '通过 JSX 编译和配置检查。',
        'edit',
      )
    case 'data':
      return data(p, method === 'PUT' ? body : undefined)
    case 'quote': {
      const { pricing } = (await version(p)) as Artifact
      const amounts: number[] = body.amounts
      if (
        !Array.isArray(amounts) ||
        amounts.length > 500 ||
        amounts.some(v => !Number.isFinite(v) || v < 0 || v > 1e8)
      )
        throw Error('金额超出范围')
      const total = Math.round(amounts.reduce((a, b) => a + b, 0) * 100) / 100,
        discount = total >= pricing.minimum ? Math.min(total, pricing.reduction) : 0
      return { total, discount, due: Math.round((total - discount) * 100) / 100 }
    }
    case 'docs': {
      if (form) {
        const file = await read(form)
        await change(id, q => {
          if (q.docs.length >= 6) throw Error('每个项目最多 6 份参考资料')
          q.docs.push(file)
        })
        return { name: file.name, size: file.size, id: file.id }
      }
      if (method === 'DELETE')
        await change(id, q => {
          q.docs = q.docs.filter(d => d.id !== which)
        })
      return {}
    }
    case 'search':
      return search(p.docs, body.text)
  }
  throw Error('该操作需要运行自托管版。')
}
export async function handle(path: string, init: RequestInit) {
  try {
    return await dispatch(path, init)
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError')
      throw Error('浏览器存储空间已满，请先导出作品并释放空间。')
    throw e
  }
}
