import { useEffect, useRef, useState } from 'react'
import { Lab } from './Lab'
import {
  FlaskConical,
  ArrowUp,
  BookOpen,
  Check,
  ChevronRight,
  CodeXml,
  Download,
  History as HistoryIcon,
  LoaderCircle,
  Moon,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Sunset,
  Trees,
  Volume2,
  VolumeX,
  WandSparkles,
} from 'lucide-react'
import { Back, ProjectName, IconButton, Speech, Wait, Lost, Modal, Brand } from '../ui/shared'
import { Share } from '../ui/Share'
import { History } from '../studio/Tools'
import { getProject, send, pathFor } from '../api'
import { notify, useStore, describe, guardNavigation } from '../state'
import { Behind, Builder, LawBook, Sign } from './Book'
import { Stage, Scenery, art } from './Stage'
import { StoryStudio } from './story/StoryStudio'
import type { Drawing } from './clay'
import { surprise, replaceActor } from './story/author'
import { Paint } from './Paint'
import {
  type Action,
  type WorldData,
  type Tool,
  type Thing,
  type Rule,
  type Law,
  tools,
  isActor,
  Simulator,
  ruleName,
  newId,
  onLand,
} from './engine'
import type { Full, Version } from '../types'
import './island.css'
import './world.css'
type Panel =
  | 'restyle'
  | 'lab'
  | 'paint'
  | 'behind'
  | 'rules'
  | 'history'
  | 'object'
  | 'restore'
  | 'assist'
  | 'help'
  | ''
const quick: [Action, string][] = [
  ['candy', '糖果雨'],
  ['carrot', '胡萝卜'],
  ['rain', '下雨'],
  ['home', '回家'],
]
const example = [
  '每隔 10 秒下一场糖果雨',
  '吃到胡萝卜就缩小一点',
  '下雨就长蘑菇',
  '吃到蘑菇就会飞',
  '碰到云朵就下雨',
  '到了晚上就睡觉',
  '进不了门就缩小一点',
]
export default function World({ id }: { id: string }) {
  const [p, setP] = useState<Full<WorldData>>(),
    [sim, put] = useState<Simulator>(),
    [bad, fail] = useState('')
  const [preview, peek] = useState(0),
    [busy, wait] = useState(false),
    [saving, lock] = useState(false)
  const [panel, set] = useState<Panel>(''),
    [seed, prime] = useState<Rule>()
  const [focus, choose] = useState('momo'),
    [thing, detail] = useState<Thing>(),
    [tool, equip] = useState<Tool>(),
    [decor, layout] = useState(false)
  const [book, show] = useState(() => window.innerWidth > 900)
  const [wish, write] = useState(''),
    [speed, rate] = useState(1),
    [sound, audible] = useState(false)
  const [hint, advise] = useState(''),
    [solved, congrats] = useState(false)
  const [, redraw] = useState(0)
  const ctx = useRef<AudioContext | null>(null)
  const { status } = useStore()
  const savingRef = useRef(false)
  const input = useRef<HTMLInputElement>(null)
  function ding(hz: number, force = false) {
    if ((!sound && !force) || !window.AudioContext) return
    const c = (ctx.current ??= new AudioContext())
    if (c.state === 'suspended') c.resume()
    const tone = c.createOscillator(),
      gain = c.createGain()
    tone.type = 'sine'
    tone.frequency.value = hz
    gain.gain.setValueAtTime(0.001, c.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.09, c.currentTime + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.32)
    tone.connect(gain)
    gain.connect(c.destination)
    tone.start()
    tone.stop(c.currentTime + 0.33)
  }
  async function load(n?: number) {
    const next = await getProject<WorldData>(id, n)
    if (next.kind !== 'world') throw Error('这是一个应用，请从作品库打开。')
    setP(next)
    peek(n && n !== next.current ? n : 0)
    put(new Simulator(next.payload))
    choose('momo')
    set('')
    rate(1)
    layout(false)
    equip(undefined)
    advise('')
  }
  useEffect(() => {
    load().catch(e => fail(describe(e)))
    return () => {
      ctx.current?.close()
    }
  }, [id])
  useEffect(() => {
    if (!saving) return
    const block = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = true
    }
    const clear = guardNavigation(() => {
      notify('正在保存小岛，请稍等一下。')
      return false
    })
    window.addEventListener('beforeunload', block)
    return () => {
      clear()
      window.removeEventListener('beforeunload', block)
    }
  }, [saving])
  if (bad) return <Lost message={bad} />
  if (!p || !sim) return <Wait text="正在打开小小宇宙…" />
  const world = p.payload
  const hero = world.things.find(o => o.id === focus) || world.things[0]
  const close = () => set('')
  function play() {
    if (!speed) rate(1)
    advise('')
    redraw(t => t + 1)
  }
  async function update(data: WorldData, message: string) {
    if (!p || !sim || preview) return false
    if (savingRef.current) {
      notify('正在保存上一笔，稍等一下。')
      return false
    }
    savingRef.current = true
    lock(true)
    try {
      const version = await send<Version>(pathFor(id) + '/world', { world: data, base: p.current, message })
      sim.update(data)
      setP(old => old && { ...old, payload: data, versions: [version, ...old.versions], current: version.n })
      if (!data.things.find(x => x.id === focus)) choose('momo')
      ding(734)
      return true
    } catch (e) {
      notify(describe(e))
      return false
    } finally {
      lock(false)
      savingRef.current = false
    }
  }
  function edit(r: Rule) {
    prime(r)
    set('rules')
  }
  function place(x: number, y: number) {
    if (!tool || preview) return
    if (!onLand(x, y)) {
      notify('请点小岛中间的草地。')
      return
    }
    if (world.things.length >= 35) {
      notify('岛上有点挤啦，先移走一件吧。')
      return
    }
    const item = { id: newId(), kind: tool, name: tools[tool], x, y }
    update({ ...world, things: [...world.things, item] }, '在岛上放了' + item.name)
  }
  async function move(tid: string, x: number, y: number) {
    const item = world.things.find(t => t.id === tid)!
    await update(
      { ...world, things: world.things.map(t => (t.id === tid ? { ...t, x, y } : t)) },
      '移动了' + item.name,
    )
  }
  if (world.mode === 'story' && world.story)
    return <StoryStudio key={preview || 'now'} initial={p} preview={preview} load={load} />
  async function draw(drawing: Drawing) {
    const { name } = drawing
    if (world.things.length >= 35 || world.rules.length > 30) {
      notify('小岛快装满了，先留出两个法则的位置吧。')
      return
    }
    const who = newId(),
      n = world.things.filter(isActor).length
    const friend: Thing = {
      id: who,
      kind: 'doodle',
      ...drawing,
      x: n === 1 ? 32 : 22 + ((n * 17) % 55),
      y: n === 1 ? 62 : 49 + ((n * 7) % 17),
    }
    const rules: Rule[] = [
      { id: newId(), when: 'tap', then: 'jump', target: who, enabled: true, seconds: 10 },
      { id: newId(), when: 'candy', then: 'grow', target: who, enabled: true, seconds: 10 },
    ]
    if (
      await update(
        { ...world, things: [...world.things, friend], rules: [...world.rules, ...rules] },
        '画出了新伙伴「' + name + '」',
      )
    ) {
      close()
      choose(who)
      sim?.do('jump', who)
      play()
      advise(name + '上岛啦！点它让它跳一跳，拖动它换个位置。')
    }
  }
  async function rule(r: Rule, del = false) {
    if (!sim) return
    const exists = world.rules.some(a => a.id === r.id)
    const next = del
      ? world.rules.filter(a => a.id !== r.id)
      : exists
        ? world.rules.map(a => (a.id === r.id ? r : a))
        : [...world.rules, r]
    const verb = del ? '删除' : !exists ? '添加' : r.enabled ? '更新' : '关闭'
    if (await update({ ...world, rules: next }, verb + '法则 · ' + ruleName(r))) {
      close()
      play()
      write('')
      choose(r.target)
      if (!del && r.enabled) {
        if (r.when === 'now') advise('已施放魔法！点「试一试」还能再来一次。')
        if (r.when === 'carrot') advise('新办法准备好了。让伙伴吃颗胡萝卜，再带它回家吧！')
        else if (r.when !== 'now') advise('法则已生效。' + ruleName(r))
      }
    }
  }
  async function cast(cloud = false) {
    if (!wish.trim() || busy || !sim) return
    wait(true)
    close()
    try {
      const law = await send<Law>(pathFor(id) + '/interpret', { prompt: wish.trim(), target: focus, cloud })
      const same = world.rules.find(
        r =>
          r.when === law.when &&
          r.then === law.then &&
          r.target === law.target &&
          (r.when !== 'timer' || r.seconds === law.seconds),
      )
      if (same?.enabled) {
        sim.execute(same)
        write('')
        play()
        notify('再次施放了这条法则')
        return
      }
      if (world.rules.length >= 32 && !same) {
        notify('法则书已经满了，可以先修改一条。')
        return
      }
      const r = { ...law, id: same?.id || newId(), enabled: true }
      if (cloud) {
        edit(r)
        return
      }
      await rule(r)
    } catch (e) {
      if (!cloud && status.model) set('assist')
      else notify(describe(e))
    } finally {
      wait(false)
    }
  }
  async function exportFile() {
    if (!p) return
    try {
      const x = await import('./export')
      await x.exportIsland(p.title, world)
      notify('已打包当前小岛、画作和法则，双击网页就可以玩。')
    } catch (e) {
      notify(describe(e))
    }
  }
  function magic(a: Action) {
    if (!sim) return
    sim.do(a, focus)
    ding(512)
    play()
    if (a === 'home' && sim.actors[focus]?.won) {
      congrats(true)
      setTimeout(() => congrats(false), 3100)
    }
  }
  const actor = sim.actors[focus]
  const message =
    sim.warn ||
    hint ||
    (solved
      ? sim.win
      : actor?.size > 1.27
        ? '伙伴长大啦！它还能进家门吗？试试「回家」。'
        : sim.log[0]?.message || '先下一场糖果雨，看看团子会发生什么？')
  return (
    <div className={'universe ' + (book ? 'book-open ' : '') + (decor ? 'editing-land' : '')}>
      <Scenery theme={sim.theme} />
      <header className="island-top">
        <div className="island-meta glass">
          <Back />
          <Brand mini />
          <ProjectName p={p} onSave={title => setP({ ...p, title })} />
          <small>{saving ? '保存中' : preview ? '看旧版本' : '已保存'}</small>
        </div>
        <div className="timebox glass">
          <IconButton
            label="重新开始"
            onClick={() => {
              put(new Simulator(world))
              advise('')
              rate(1)
            }}
          >
            <RotateCcw size={17} />
          </IconButton>
          <IconButton label={speed ? '暂停' : '继续'} onClick={() => rate(speed ? 0 : 1)} className="play-time">
            {speed ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
          </IconButton>
          <button className="faster" onClick={() => rate(speed === 2 ? 1 : 2)} aria-label="切换时间速度">
            {speed || 1}×
          </button>
          <IconButton
            label={sound ? '关闭声音' : '开启声音'}
            onClick={() => {
              audible(!sound)
              if (!sound) ding(644, true)
            }}
          >
            {sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </IconButton>
        </div>
        <div className="world-actions glass">
          {!preview && (
            <button
              className="to-stories"
              disabled={saving}
              onClick={async () => {
                if (
                  await update(
                    { ...world, mode: 'story', story: world.story || surprise(focus) },
                    '进入故事工坊',
                  )
                )
                  close()
              }}
            >
              故事工坊
            </button>
          )}
          <button onClick={() => set('behind')} aria-label="魔法揭秘">
            <CodeXml size={18} />
            <span>魔法揭秘</span>
          </button>
          <button disabled={saving} onClick={() => set('history')} aria-label="时光机">
            <HistoryIcon size={18} />
            <span>时光机</span>
          </button>
          <Share world id={id} n={preview || p.current} disabled={saving} />
          <button aria-label="导出小岛" onClick={exportFile}>
            <Download size={17} />
            <span>导出</span>
          </button>
        </div>
      </header>
      {preview > 0 && (
        <div className="past-world glass">
          时光机 · v{preview}
          <button onClick={() => load()}>回到现在</button>
          <button onClick={() => set('restore')}>恢复</button>
        </div>
      )}
      <div className="stage-zone">
        <Stage
          sim={sim}
          speed={panel ? 0 : speed}
          selected={focus}
          refresh={() => redraw(t => t + 1)}
          ding={ding}
          choose={k => {
            const item = world.things.find(t => t.id === k)
            if (!item) return
            if (isActor(item)) {
              choose(k)
              advise('')
              if (!speed) rate(1)
            }
            if (!preview && (!isActor(item) || decor)) {
              detail(item)
              set('object')
            }
          }}
          move={preview ? undefined : move}
          clickLand={place}
          tool={!!tool}
        />
      </div>
      <div className="left-tools glass">
        <button
          disabled={!!preview}
          onClick={() => {
            set('paint')
            layout(false)
            equip(undefined)
          }}
        >
          <span className="tool-draw">
            <Palette size={23} />
          </span>
          画伙伴
        </button>
        <button
          disabled={!!preview}
          data-on={decor}
          onClick={() => {
            layout(!decor)
            equip(undefined)
            if (innerWidth < 1000) show(false)
          }}
        >
          <span className="tool-build">
            <Trees size={23} />
          </span>
          布置
        </button>
        <button
          data-on={book}
          onClick={() => {
            show(!book)
            layout(false)
            equip(undefined)
          }}
        >
          <span className="tool-book">
            <BookOpen size={22} />
          </span>
          法则
        </button>
        <button
          onClick={() => {
            if (!preview)
              edit({ id: newId(), when: 'carrot', then: 'shrink', seconds: 10, target: focus, enabled: true })
          }}
          disabled={!!preview}
        >
          <span className="tool-wand">
            <WandSparkles size={22} />
          </span>
          新法则
        </button>
        <button disabled={!!preview} onClick={() => set('lab')}>
          <span className="tool-lab">
            <FlaskConical size={22} />
          </span>
          实验室
        </button>
      </div>
      {book && (
        <LawBook
          sim={sim}
          selected={focus}
          preview={!!preview}
          close={() => show(false)}
          edit={edit}
          flip={r => rule({ ...r, enabled: !r.enabled })}
          fire={r => {
            sim.execute(r)
            ding(628)
            play()
            if (innerWidth < 901) show(false)
          }}
        />
      )}
      <div className="base-zone">
        {!decor && (
          <div className="fairy glass" role="status" aria-live="polite">
            <img src="./mori.svg" alt="Mori" />
            <span>{message}</span>
            <button aria-label="打开探索提示" onClick={() => set('help')}>
              ?
            </button>
          </div>
        )}
        {decor ? (
          <div className="decor glass">
            <div className="decor-line">
              <b>布置小岛</b>
              <span>选好后点草地，拖动可换位置</span>
              <div className="grow" />
              <IconButton
                label="完成布置"
                onClick={() => {
                  equip(undefined)
                  layout(false)
                }}
              >
                <Check size={18} />
              </IconButton>
            </div>
            <div className="tool-choices">
              {(Object.keys(tools) as Tool[]).map(k => (
                <button key={k} data-on={k === tool} onClick={() => equip(k === tool ? undefined : k)}>
                  {k === 'rock' || k === 'pond' ? <span className={'geo-' + k} /> : <img src={art(k)} alt="" />}
                  {tools[k]}
                </button>
              ))}
            </div>
            <div className="theme-choices">
              {(
                [
                  ['spring', '晴空', Sun],
                  ['sunset', '日落', Sunset],
                  ['night', '夜空', Moon],
                ] as const
              ).map(([v, t, Icon]) => (
                <button
                  data-on={sim.theme === v}
                  onClick={async () => {
                    if (await update({ ...world, theme: v }, '小岛换成' + t)) {
                      sim.theme = v
                      sim.trigger(v === 'night' ? 'night' : 'day')
                    }
                  }}
                  key={v}
                >
                  <Icon size={16} />
                  {t}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="quick-magic">
              {quick.map(([k, t]) => (
                <button key={k} className="glass" onClick={() => magic(k)}>
                  <Sign name={k} />
                  {t}
                </button>
              ))}
            </div>
            {!preview && (
              <div className="wish glass">
                <button
                  className="selected-pet"
                  aria-label="当前伙伴"
                  onClick={() => {
                    detail(hero)
                    set('object')
                  }}
                >
                  <img src={hero.image || art('momo')} alt="" />
                  <span>{hero.name}</span>
                </button>
                <input
                  ref={input}
                  value={wish}
                  maxLength={240}
                  onChange={e => write(e.target.value)}
                  aria-label="告诉小岛一条法则"
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) cast()
                  }}
                  placeholder="试试说，吃到胡萝卜就变小…"
                />
                <Speech accept={s => write(wish + s)} />
                <IconButton
                  label="施放魔法"
                  className="cast"
                  disabled={busy || saving}
                  onClick={() => (wish.trim() ? cast() : set('help'))}
                >
                  {busy ? <LoaderCircle className="spin" /> : <ArrowUp size={23} />}
                </IconButton>
              </div>
            )}
          </>
        )}
      </div>
      {panel === 'lab' && (
        <Lab
          world={world}
          selected={focus}
          close={close}
          keep={async (w, message) => {
            if (await update(w, message)) {
              put(new Simulator(w))
              advise('实验法则已带回来啦！试试糖果雨或下雨，看看自己的小岛有什么变化。')
              rate(1)
              return true
            }
            return false
          }}
        />
      )}
      {panel === 'paint' && <Paint close={close} apply={draw} />}
      {panel === 'restyle' && thing && (
        <Paint
          initial={thing}
          label="保存造型"
          close={close}
          apply={async drawing => {
            if (
              await update(
                { ...world, things: world.things.map(t => (t.id === thing.id ? { ...t, ...drawing } : t)) },
                '给' + drawing.name + '换了造型',
              )
            )
              close()
          }}
        />
      )}
      {panel === 'rules' && seed && (
        <Builder close={close} world={world} seed={seed} save={r => rule(r)} remove={r => rule(r, true)} />
      )}
      {panel === 'behind' && <Behind world={world} close={close} />}
      {panel === 'history' && (
        <History p={p} pick={n => load(n).catch(e => notify(describe(e)))} close={close} />
      )}
      {panel === 'restore' && (
        <Modal title={'回到 v' + preview + ' 的小岛？'} close={close}>
          <p className="hint">现在的版本仍然会保存在时光机里。</p>
          <div className="modal-buttons">
            <button className="secondary" onClick={close}>
              取消
            </button>
            <button
              className="primary"
              onClick={async () => {
                try {
                  await send(pathFor(id) + '/versions/' + preview + '/restore', { base: p.current })
                  await load()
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
      {panel === 'assist' && (
        <Modal title="请 AI 伙伴帮忙？" close={close}>
          <p className="hint">
            这句话在本地还读不懂。经家长同意，可以把下面这一句话交给云端模型来解读。请不要包含个人信息。也可以直接用图标拼法则。
          </p>
          <p className="quote-wish">{wish}</p>
          <div className="modal-buttons">
            <button
              className="secondary"
              onClick={() =>
                edit({ id: newId(), when: 'tap', then: 'jump', seconds: 10, target: focus, enabled: true })
              }
            >
              用图标拼
            </button>
            <button className="primary" onClick={() => cast(true)}>
              只发送这句话
            </button>
          </div>
        </Modal>
      )}
      {panel === 'help' && (
        <Modal title="来试试世界的法则" close={close}>
          <p className="hint">
            点糖果雨，让伙伴长大，再试试回家。门太小怎么办？可以选一条提示，或者用麦克风说出自己的办法。
          </p>
          <div className="example-laws">
            {example.map(s => (
              <button
                key={s}
                onClick={() => {
                  write(s)
                  close()
                  setTimeout(() => input.current?.focus(), 70)
                }}
              >
                {s}
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
        </Modal>
      )}
      {panel === 'object' && thing && (
        <Modal title={thing.name} close={close}>
          <p className="hint">
            {isActor(thing)
              ? thing.kind === 'doodle' && world.story
                ? '美化同时作用于故事和小岛。移走伙伴后，故事中会由团子代替。'
                : '点击它可以触发法则。试着拖动它，让它去喜欢的地方。'
              : '拖动可以换个位置。时光机会记住你的每次修改。'}
          </p>
          <div className="modal-buttons">
            {thing.kind === 'doodle' && (
              <button className="secondary" onClick={() => set('restyle')}>
                美化和改画
              </button>
            )}
            {thing.id !== 'momo' && (
              <button
                className="danger-btn"
                onClick={async () => {
                  if (
                    await update(
                      {
                        ...world,
                        story: replaceActor(world.story, thing.id, 'momo'),
                        things: world.things.filter(o => o.id !== thing.id),
                        rules: world.rules.filter(r => r.target !== thing.id),
                      },
                      '移走了' + thing.name,
                    )
                  ) {
                    close()
                    notify('已移走。可以从时光机恢复。')
                  }
                }}
              >
                移出小岛{isActor(thing) ? '和关联法则' : ''}
              </button>
            )}
            {isActor(thing) && (
              <button
                className="primary"
                onClick={() =>
                  edit({
                    id: newId(),
                    target: thing.id,
                    when: 'tap',
                    then: 'heart',
                    seconds: 10,
                    enabled: true,
                  })
                }
              >
                为它创造法则
              </button>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
