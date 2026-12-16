import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clapperboard,
  CodeXml,
  Copy,
  Dices,
  Download,
  FilePlus2,
  Gamepad2,
  GitFork,
  History as Time,
  Images,
  LoaderCircle,
  Map as MapIcon,
  Orbit,
  Palette,
  Pencil,
  Play,
  Plus,
  RefreshCcw,
  Redo2,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react'
import { pathFor, send } from '../../api'
import { describe, go, notify, useStore } from '../../state'
import { IconButton, Modal, ProjectName } from '../../ui/shared'
import { Share } from '../../ui/Share'
import { History } from '../../studio/Tools'
import type { Full } from '../../types'
import { newId, isActor, type Thing, type WorldData } from '../engine'
import type { Drawing } from '../clay'
import { Paint } from '../Paint'
import { blank, piece, freshPoint, randomScene, removeScene, validOrder } from './author'
import { modes, places, objective, routes, type Point, type Scene, type Story, type Role } from './model'
import { Inspector, type Section, type Change } from './Inspector'
import { repairCast } from './plot'
import { Theater } from './Theater'
import { CanvasStage, TinyScene } from './Stage'
import { useJournal, type Volume } from './journal'
import { AuthorDialog, NewPage } from './AuthorDialog'
import { planet, planetName } from './landscape'
import { MotionPad } from './MotionPad'
import { StoryMap } from './StoryMap'
import { connections, lastStop, duplicate, extend } from './paths'
import { createBook, saveBook } from './book'
import './studio.css'

type Panel =
  | 'prop'
  | 'trace'
  | 'map'
  | 'export'
  | 'author'
  | 'add'
  | 'blank'
  | 'draw'
  | 'history'
  | 'cast'
  | 'backdrop'
  | 'restore'
  | 'behind'
  | 'remove'
  | 'conflict'
  | ''
type Intent = 'new' | 'append' | 'revise'
type Props = { initial: Full<WorldData>; preview: number; load: (n?: number) => Promise<void> }
const asset = (a: Thing) => a.image || './art/momo.webp'
export function StoryStudio({ initial, preview, load }: Props) {
  const { book, info, state, problem, record, flush, undo, redo, canUndo, canRedo, rename, discard } =
    useJournal(initial, preview)
  const { story } = book,
    scenes = story.scenes
  const [selected, focus] = useState(scenes[0].id),
    [item, choose] = useState('')
  const first = useStore.getState().entry
  const [tab, open] = useState<Section>(scenes.length === 1 && scenes[0].place === 'paper' ? 'scene' : 'plot'),
    [panel, show] = useState<Panel>(
      !preview && initial.id === first?.id ? (first.mode === 'draw' ? 'draw' : 'author') : '',
    )
  useEffect(() => {
    if (initial.id === first?.id) useStore.setState({ entry: undefined })
  }, [initial.id])
  const [performance, start] = useState<number | null>(null)
  const [intent, aim] = useState<Intent>('new'),
    [random, roll] = useState(false)
  const [index, mark] = useState(0),
    [actor, edit] = useState<Thing>()
  const [drawName, suggest] = useState('')
  const [role, purpose] = useState<Role>('friend')
  const [all, every] = useState(true)
  const [pending, wait] = useState(false)
  const rail = useRef<HTMLDivElement>(null)
  const { create } = useStore()
  const pos = Math.max(
    0,
    scenes.findIndex(s => s.id === selected),
  )
  const roads = connections(story),
    tail = lastStop(story, pos)
  const s = scenes[pos],
    beat = Math.min(index, s.steps.length - 1)
  const actors = book.things.filter(isActor)
  const hero = actors.find(a => a.id === s.hero)!
  const readOnly = !!preview
  const artMode = tab === 'game' && s.mode === 'movie'
  const close = () => show('')
  const busy = state !== 'stored'
  function pick(id: string, keepTab = false) {
    focus(id)
    choose('')
    mark(0)
    if (!keepTab) open('plot')
  }
  useEffect(() => {
    const strip = rail.current,
      card = strip?.querySelector<HTMLElement>('[aria-current="step"]')
    if (strip && card) {
      const r = strip.getBoundingClientRect(),
        q = card.getBoundingClientRect()
      if (q.left < r.left) strip.scrollLeft += q.left - r.left - 5
      if (q.right > r.right) strip.scrollLeft += q.right - r.right + 5
    }
  }, [selected, performance, scenes.length])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [performance])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (panel || performance !== null || preview || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z')
        return
      if ((e.target as HTMLElement).closest('input, select, textarea, [contenteditable=true]')) return
      e.preventDefault()
      if (e.shiftKey) redo()
      else undo()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const update: Change = (change, message, group = false) => {
    const target = repairCast({ ...s, ...change })
    if (target.intro !== s.intro || target.finish !== s.finish) target.staged = false
    if (change.objects && ((s.meet && !target.meet) || (s.finale?.friend && !target.finale?.friend)))
      notify('伙伴离场了，相遇和结尾也一起调整了。可以撤销。')
    if (target.steps.some(b => b.actor && !target.objects.some(o => o.id === b.actor))) {
      target.steps = target.steps.map(b =>
        b.actor && !target.objects.some(o => o.id === b.actor) ? { ...b, actor: null } : b,
      )
      notify('演员离场了，它的动作暂时交给主角。可以撤销。')
    }
    const surviving = target.magic?.filter(
      m =>
        !m.object ||
        target.objects.some(
          o =>
            o.id === m.object &&
            (m.when === 'tap' ||
              (m.when === 'collect' && o.role === 'prize') ||
              (m.when === 'hit' && o.role === 'danger') ||
              (m.when === 'meet' && o.role === 'friend')),
        ),
    )
    if (surviving?.length !== target.magic?.length) notify('对应的道具改变了，已一起移走它的法则。可以撤销。')
    const value = {
      ...book,
      story: { scenes: scenes.map(a => (a.id === s.id ? { ...target, magic: surviving } : a)) },
    }
    return record(value, message, group)
  }
  const editTab = (k: Section) => {
    open(k)
    choose('')
    mark(0)
  }
  function ask(mode: Intent, dice = false) {
    aim(mode)
    roll(dice)
    show('author')
  }
  function paint(t?: Thing) {
    edit(t)
    show('draw')
  }
  function add(page: Scene, branch = false) {
    try {
      const pages = extend(story, { scenes: [page] }, branch ? pos : tail, branch)
      if (record({ ...book, story: pages }, branch ? '新建一个分支' : '新加一幕 · ' + page.title)) {
        close()
        pick(page.id)
        if (branch) notify('新分支已连好，回到「' + s.title + '」可以改选项。')
      }
    } catch (e) {
      notify(describe(e))
    }
  }
  function accept(next: Story, kind: Intent, after = tail) {
    if (kind === 'revise') {
      if (update(next.scenes[0], '一句话修改第 ' + (pos + 1) + ' 幕')) close()
      return
    }
    try {
      const value = kind === 'new' ? next : extend(story, next, after)
      if (record({ ...book, story: value }, kind === 'new' ? '编排新故事' : '续写故事')) {
        pick(next.scenes[0].id)
        close()
        notify('故事排好啦！现在可以直接试玩，也可以改每一幕。')
      }
    } catch (e) {
      notify(describe(e))
    }
  }
  function arrange(delta: number) {
    const list = scenes.slice()
    list.splice(pos, 1)
    list.splice(pos + delta, 0, s)
    if (!validOrder(list)) {
      notify('这会让分支往回走，请先在剧情里换个目的地。')
      return
    }
    record({ ...book, story: { scenes: list } }, '调整幕的顺序')
  }
  function swap(id: string, value: Volume = book) {
    return { ...value, story: { scenes: scenes.map(sc => (all || sc.id === s.id ? { ...sc, hero: id } : sc)) } }
  }
  function apply(drawing: Drawing) {
    let next: Volume
    if (actor && panel !== 'prop')
      next = { ...book, things: book.things.map(a => (a.id === actor.id ? { ...a, ...drawing } : a)) }
    else {
      if (book.things.length >= 35) {
        notify('伙伴太多了，请先移走一个。')
        return
      }
      const id = newId()
      const t: Thing = {
        id,
        kind: 'doodle',
        ...drawing,
        x: 24 + ((actors.length * 17) % 50),
        y: 52 + ((actors.length * 9) % 17),
      }
      const rules =
        book.rules.length < 32
          ? [
              ...book.rules,
              {
                id: newId(),
                when: 'tap' as const,
                then: 'jump' as const,
                target: id,
                seconds: 10,
                enabled: true,
              },
            ]
          : book.rules
      const shared = { ...book, things: [...book.things, t], rules }
      if (panel === 'prop') {
        if (s.objects.length >= 32) {
          notify('先拿走一个道具再放吧。')
          return
        }
        const obj = piece(role, ('@' + id) as `@${string}`, freshPoint(s))
        next = {
          ...shared,
          story: {
            scenes: scenes.map(old => (old.id === s.id ? { ...old, objects: [...old.objects, obj] } : old)),
          },
        }
        if (record(next, '我画的道具 · ' + drawing.name)) {
          close()
          if (drawName) {
            choose('')
            open('plot')
            notify('新伙伴登场了！点「按剧情布置舞台」就能安排它的任务。')
          } else {
            select(obj.id)
            notify('道具画好啦！其他幕也可以从道具栏放进来。')
          }
        }
        return
      }
      next = swap(id, shared)
    }
    if (record(next, (actor ? '修改造型 · ' : '画出主角 · ') + drawing.name)) {
      close()
      choose('')
      open('plot')
      notify(actor ? '新造型已经换好啦。' : drawing.name + '登场啦！讲个故事，带它去冒险吧。')
    }
  }
  function move(id: string, p: Point) {
    if (id === 'hero') update({ start: s.mode === 'catch' ? { x: p.x, y: 79 } : p }, '移动主角')
    else if (id === 'beat')
      update({ steps: s.steps.map((b, i) => (beat === i ? { ...b, ...p } : b)) }, '设置动作终点')
    else update({ objects: s.objects.map(o => (o.id === id ? { ...o, ...p } : o)) }, '移动道具')
  }
  function select(id: string) {
    if (id === 'hero') {
      choose('hero')
      if (!artMode) open('plot')
      return
    }
    if (id === 'beat') return
    choose(id)
    if (id) open('items')
  }
  async function safeLoad(n?: number) {
    try {
      if (await flush()) {
        close()
        await load(n)
      }
    } catch (e) {
      notify(describe(e))
    }
  }
  async function island() {
    if (pending) return
    wait(true)
    try {
      if (!(await flush())) return
      if (record({ ...book, mode: 'island' }, '前往法则小岛') && (await flush())) await load()
    } catch (e) {
      notify(describe(e))
    } finally {
      wait(false)
    }
  }
  async function download() {
    try {
      const exporter = await import('../export')
      await exporter.exportIsland(info.title, book)
      notify('已打包整部故事。双击下载的网页就能离线玩。')
    } catch (e) {
      notify(describe(e))
    }
  }
  if (performance !== null)
    return (
      <Theater
        title={info.title}
        story={story}
        actors={actors}
        index={performance}
        edit={i => {
          pick(scenes[i].id, true)
          start(null)
        }}
      />
    )
  return (
    <div className="story-studio">
      <header className="writer-bar">
        <IconButton
          label="返回小小宇宙"
          onClick={async () => {
            if (await flush()) go('universe')
          }}
        >
          <ArrowLeft size={20} />
        </IconButton>
        <img src="./mori.svg" width={32} alt="Mori" />
        <ProjectName p={info} onSave={rename} />
        <small className="save-badge" role="status">
          {readOnly ? (
            '预览 v' + preview
          ) : state === 'error' ? (
            '未保存'
          ) : busy ? (
            <>
              <LoaderCircle className="spin" size={13} />
              保存中
            </>
          ) : (
            <>
              <Check size={14} />
              已保存
            </>
          )}
        </small>
        <div className="grow" />
        <div className="writer-actions">
          <button aria-label="魔法揭秘" onClick={() => show('behind')}>
            <CodeXml size={17} />
            <span>魔法揭秘</span>
          </button>
          <button
            aria-label="时光机"
            onClick={async () => {
              if (await flush()) show('history')
            }}
          >
            <Time size={17} />
            <span>时光机</span>
          </button>
          <Share id={info.id} n={preview || info.current} disabled={busy} world />
          <button aria-label="导出故事" onClick={() => show('export')}>
            <Download size={17} />
            <span>导出</span>
          </button>
        </div>
        <button className="watch-all" onClick={() => start(0)}>
          <Play size={16} fill="currentColor" />
          从头玩
        </button>
      </header>
      {problem && (
        <div className="story-alert" role="alert">
          {problem}
          <button onClick={() => void flush()}>重试保存</button>
          <button onClick={() => show('conflict')}>保留副本</button>
        </div>
      )}
      {readOnly && (
        <div className="story-alert">
          正在看以前的版本 v{preview}
          <button onClick={() => safeLoad()}>回到现在</button>
          <button onClick={() => show('restore')}>恢复</button>
        </div>
      )}
      <div className="writer-wrap">
        <div className="creator-heading">
          <div>
            <h1>
              <Orbit size={21} />
              小小宇宙 <span>故事工坊</span>
            </h1>
            {!readOnly && (
              <button className="go-island" aria-label="法则小岛" disabled={pending} onClick={island}>
                法则小岛
                <ChevronRight size={14} />
              </button>
            )}
          </div>
          {!readOnly && (
            <div className="big-ideas">
              <button
                className="draw-lead"
                onClick={() => {
                  every(true)
                  paint()
                }}
              >
                <Palette size={19} />
                画主角
              </button>
              <button className="tell-tale" onClick={() => ask('new')}>
                <BookOpen size={19} />
                我来讲故事
              </button>
              <button className="mix-it" onClick={() => ask('new', true)}>
                <Dices size={19} />
                随机故事
              </button>
              <button className="start-over" onClick={() => show('blank')}>
                <FilePlus2 size={18} />
                从空白开始
              </button>
            </div>
          )}
        </div>
        <div className={'maker-columns' + (readOnly ? ' review-only' : '')}>
          <main className="director-desk">
            <div className="set-bar">
              <span>第 {pos + 1} 幕</span>
              <input
                readOnly={readOnly}
                aria-label="这一幕的名字"
                key={s.id}
                className="scene-title"
                maxLength={48}
                value={s.title}
                onChange={e => update({ title: e.target.value }, '改幕名', true)}
                onBlur={() => {
                  if (!s.title.trim()) update({ title: places[s.place] }, '改幕名')
                }}
              />
              <div className="grow" />
              {!readOnly && (
                <>
                  <IconButton label="撤销上一步" disabled={!canUndo} onClick={undo}>
                    <Undo2 size={17} />
                  </IconButton>
                  <IconButton label="重做上一步" disabled={!canRedo} onClick={redo}>
                    <Redo2 size={17} />
                  </IconButton>
                  <button
                    className="replace-page"
                    onClick={() => {
                      const page = randomScene(s.hero, s.place)
                      update({ ...page, id: s.id, exits: s.exits }, '随机换一幕')
                      pick(s.id)
                    }}
                  >
                    <RefreshCcw size={15} />
                    换一幕
                  </button>
                </>
              )}
            </div>
            <CanvasStage
              scene={s}
              actors={actors}
              edit={
                readOnly
                  ? undefined
                  : {
                      selected: item,
                      move,
                      select,
                      beat: artMode ? beat : undefined,
                      place: artMode ? pt => move('beat', pt) : undefined,
                    }
              }
            >
              {!readOnly && (
                <button
                  className="location-chip"
                  onClick={e => {
                    e.stopPropagation()
                    editTab('scene')
                  }}
                >
                  <Images size={14} />
                  {s.place === 'dream' ? planetName(s.terrain ?? s.seed) : places[s.place]}
                  <ChevronRight size={14} />
                </button>
              )}
            </CanvasStage>
            <div className="now-playing">
              <button className="objective" disabled={readOnly} onClick={() => editTab('game')}>
                <span>{s.mode === 'movie' ? <Clapperboard size={20} /> : <Gamepad2 size={22} />}</span>
                <div>
                  <b>{objective(s, actors)}</b>
                  <small>{artMode ? '拖动半透明演员，改变动作的终点' : '拖动角色和道具，点这里改玩法'}</small>
                </div>
              </button>
              <button className="try-page" onClick={() => start(pos)}>
                <Play size={15} fill="currentColor" />
                {s.mode === 'movie' ? '试播这一幕' : '试玩这一幕'}
              </button>
            </div>
            <section className="story-sequence">
              <div className="strip-line">
                <Clapperboard size={17} />
                <h2>我的分镜</h2>
                <small>{scenes.length} 幕</small>
                <button aria-label="故事地图" className="open-story-map" onClick={() => show('map')}>
                  <MapIcon size={15} />
                  <span>故事地图</span>
                  {roads.missing > 0 && <b>{roads.missing}</b>}
                </button>
                <i />
                {!readOnly && (
                  <>
                    <IconButton label="上一格" disabled={!pos} onClick={() => arrange(-1)}>
                      <ArrowLeft size={15} />
                    </IconButton>
                    <IconButton label="下一格" disabled={pos === scenes.length - 1} onClick={() => arrange(1)}>
                      <ArrowRight size={15} />
                    </IconButton>
                    <IconButton
                      label="复制这一幕"
                      disabled={scenes.length >= 12}
                      onClick={() => {
                        const next = duplicate(story, pos)
                        if (record({ ...book, story: next }, '复制一幕')) pick(next.scenes[pos + 1].id)
                      }}
                    >
                      <Copy size={15} />
                    </IconButton>
                    <IconButton
                      label="删除这一幕"
                      disabled={scenes.length === 1}
                      onClick={() => show('remove')}
                    >
                      <Trash2 size={15} />
                    </IconButton>
                    <button className="add-scene" disabled={scenes.length >= 12} onClick={() => show('add')}>
                      <Plus size={16} />
                      加一幕
                    </button>
                  </>
                )}
              </div>
              <div className="take-rail" ref={rail}>
                {scenes.map((page, i) => (
                  <button
                    className="take"
                    key={page.id}
                    onClick={() => pick(page.id)}
                    aria-current={i === pos ? 'step' : undefined}
                    aria-label={'第 ' + (i + 1) + ' 幕 ' + page.title}
                  >
                    <TinyScene scene={page} actors={actors} />
                    <span className="take-label">
                      <b>{i + 1}</b>
                      {page.title}
                    </span>
                    <span className="take-type">
                      {page.exits.length > 1 && <GitFork size={12} />}
                      {modes[page.mode]}
                    </span>
                  </button>
                ))}
                {!readOnly && scenes.length < 12 && (
                  <button className="continue-tale" onClick={() => ask('append')}>
                    <Plus size={21} />
                    写续集
                  </button>
                )}
              </div>
            </section>
          </main>
          {!readOnly && (
            <aside className="story-aside">
              <Inspector
                story={story}
                actors={actors}
                update={update}
                selected={item}
                select={select}
                pos={pos}
                tab={tab}
                onTab={editTab}
                beat={beat}
                drawItem={(r, name) => {
                  suggest(name || '')
                  purpose(r)
                  show('prop')
                }}
                trace={() => show('trace')}
                pickBeat={mark}
                paint={() => show('backdrop')}
                cast={() => {
                  every(false)
                  show('cast')
                }}
                write={() => ask('revise')}
                addBranch={() => add(blank(s.hero, s.place), true)}
              />
            </aside>
          )}
        </div>
      </div>
      {panel === 'export' && (
        <Modal title="把故事带走" close={close} cls="new-page">
          <button
            onClick={() => {
              close()
              void download()
            }}
          >
            <Play />
            <span>
              <b>下载可玩网页</b>
              <small>双击 HTML 文件，断网也能玩</small>
            </span>
            <ChevronRight />
          </button>
          <button
            onClick={() => {
              saveBook(info.title, book)
              close()
            }}
          >
            <BookOpen />
            <span>
              <b>保存可编辑绘本</b>
              <small>保留原画、剧情和法则。在小小宇宙点「打开绘本」继续创作</small>
            </span>
            <ChevronRight />
          </button>
          <p className="hint">绘本含本作品里的所有原画，不含历史版本。请妥善保管。</p>
        </Modal>
      )}
      {panel === 'trace' && (
        <MotionPad
          scene={s}
          beat={beat}
          actors={actors}
          close={close}
          apply={part => {
            if (update({ steps: s.steps.map((b, i) => (beat === i ? part : b)) }, '手绘动作路线')) close()
          }}
        />
      )}
      {panel === 'map' && (
        <StoryMap
          story={story}
          actors={actors}
          current={pos}
          close={close}
          record={readOnly ? undefined : next => record({ ...book, story: next }, '在故事地图上接通一幕')}
          edit={i => {
            pick(scenes[i].id)
            close()
          }}
          play={i => {
            start(i)
            close()
          }}
        />
      )}
      {panel === 'author' && (
        <AuthorDialog
          story={story}
          tail={tail}
          id={info.id}
          scene={s}
          actors={actors}
          action={intent}
          random={random}
          close={close}
          apply={accept}
        />
      )}
      {panel === 'add' && (
        <NewPage
          origin={scenes[tail]}
          scene={scenes[tail] || s}
          add={a => add(a)}
          tell={() => ask('append')}
          close={close}
        />
      )}
      {panel === 'draw' && (
        <Paint
          close={close}
          apply={apply}
          initial={actor}
          scene={s}
          label={actor ? '保存造型' : all ? '演每一幕' : '当主角'}
        />
      )}
      {panel === 'prop' && (
        <Paint close={close} apply={apply} label="放进这一幕" suggestedName={drawName} scene={s} isProp />
      )}
      {panel === 'backdrop' && (
        <Paint
          close={close}
          backdrop={{
            painting: s.painting,
            paper: s.paper,
            src:
              s.place === 'paper'
                ? undefined
                : s.place === 'dream'
                  ? planet(s.terrain ?? s.seed, s.biome)
                  : './art/set-' + s.place + '.webp',
          }}
          label="放到舞台上"
          apply={a => {
            if (update({ painting: a.image }, '画了新布景')) close()
          }}
        />
      )}
      {panel === 'cast' && (
        <Modal title="谁来当主角？" close={close} cls="cast-sheet">
          <div className="cast-list">
            {actors.map(a => (
              <div key={a.id} data-current={a.id === s.hero}>
                <button
                  onClick={() => {
                    if (record(swap(a.id), a.name + '成为主角')) close()
                  }}
                >
                  <img src={asset(a)} alt="" />
                  {a.name}
                </button>
                {a.kind === 'doodle' && (
                  <button aria-label={'美化 ' + a.name} onClick={() => paint(a)}>
                    <Sparkles size={14} />
                    美化和改画
                  </button>
                )}
              </div>
            ))}
            <button className="another-actor" onClick={() => paint()}>
              <Palette size={24} />
              再画一个
            </button>
          </div>
          <label className="cast-check">
            <input type="checkbox" checked={all} onChange={e => every(e.target.checked)} />
            让它演每一幕
          </label>
          <p className="hint">点角色就能选中。改画会更新这个角色在每一幕和小岛里的造型。</p>
        </Modal>
      )}
      {panel === 'blank' && (
        <Modal title="从一张画纸开始" close={close}>
          <p className="hint">新建一个空白作品，或用现有角色重新讲一个故事。旧版本会留在时光机里。</p>
          <div className="modal-buttons">
            <button
              className="secondary"
              onClick={() => {
                if (record({ ...book, story: { scenes: [blank(s.hero)] } }, '重新开始故事')) {
                  close()
                  pick('')
                  open('scene')
                }
              }}
            >
              沿用角色重新讲
            </button>
            <button
              className="primary"
              onClick={async () => {
                if (await flush()) await create('world', undefined, undefined, 'blank')
              }}
            >
              <FilePlus2 size={16} />
              新建空白作品
            </button>
          </div>
        </Modal>
      )}
      {panel === 'remove' && (
        <Modal title="删除这一幕？" close={close}>
          <p className="hint">「{s.title}」和通向它的分支会被移除，可以随时撤销。</p>
          <div className="modal-buttons">
            <button className="secondary" onClick={close}>
              取消
            </button>
            <button
              className="danger-btn"
              onClick={() => {
                const next = removeScene(story, s.id)
                if (record({ ...book, story: next }, '移走一幕')) {
                  pick(next.scenes[Math.max(0, pos - 1)].id)
                  close()
                }
              }}
            >
              确认删除
            </button>
          </div>
        </Modal>
      )}
      {panel === 'history' && <History p={info} pick={n => safeLoad(n)} close={close} />}
      {panel === 'restore' && (
        <Modal title={'回到 v' + preview + ' 的作品？'} close={close}>
          <p className="hint">现在的版本也会留在时光机里。</p>
          <div className="modal-buttons">
            <button className="secondary" onClick={close}>
              取消
            </button>
            <button
              className="primary"
              onClick={async () => {
                try {
                  await send(pathFor(info.id) + '/versions/' + preview + '/restore', { base: info.current })
                  await safeLoad()
                } catch (e) {
                  notify(describe(e))
                }
              }}
            >
              确认恢复
            </button>
          </div>
        </Modal>
      )}
      {panel === 'behind' && (
        <Modal title="魔法揭秘" close={close} cls="behind">
          <h3>你的故事也是一个程序！</h3>
          <p className="hint">
            每一幕都记录了主角、道具和规则。切换场景是改变状态，选择不同的路就是分支。下面是播放器真正读取的这一幕数据。
          </p>
          <div className="mappings">
            <div>
              <b>{hero.name}</b>
              <code>hero → {hero.id}</code>
            </div>
            <div>
              <b>{objective(s, actors)}</b>
              <code>{s.mode}</code>
            </div>
            {routes(story, pos).map((e, i) => (
              <div key={i}>
                <b>{e.label}</b>
                <code>→ {e.to}</code>
              </div>
            ))}
          </div>
          <pre>{JSON.stringify({ ...s, painting: s.painting ? '[手绘背景]' : undefined }, null, 2)}</pre>
          <button className="primary" onClick={close}>
            <Pencil size={16} />
            回去改一改
          </button>
        </Modal>
      )}
      {panel === 'conflict' && (
        <Modal title="把当前画面另存为新作品" close={close}>
          <p className="hint">保留此窗口的所有创作，原作品保持不变。</p>
          <div className="modal-buttons">
            <button
              className="primary"
              disabled={pending}
              onClick={async () => {
                wait(true)
                try {
                  const p = await createBook(info.title.slice(0, 52) + ' · 副本', book)
                  discard()
                  go('world/' + p.id)
                } catch (e) {
                  notify(describe(e))
                } finally {
                  wait(false)
                }
              }}
            >
              另存副本
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
