import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Dices,
  LoaderCircle,
  PencilLine,
  Sparkles,
  WandSparkles,
} from 'lucide-react'
import { Modal, Speech } from '../../ui/shared'
import { notify, useStore, describe } from '../../state'
import { send, pathFor } from '../../api'
import type { Thing } from '../engine'
import { compose, reviseScene } from './language'
import { blank, fromOutline, sceneHint } from './author'
import { connections, lastStop } from './paths'
import { TinyScene } from './Stage'
import { inspiration, patterns, type Pattern } from './inspiration'
import { keys, objective, finaleName, type Outline, type Scene, type Story } from './model'

const examples = [
  '在森林找三颗星星，当收到第二颗就下雪。然后去海边跳舞，或者去雪地找雪人。',
  '在海底找三颗珍珠，躲开水母。然后去月球接五颗星星。最后去海边跳舞，说“我把星光送给你！”',
  '在海边，点击小鱼就得到钥匙，有了钥匙，点击贝壳就得到珍珠。然后去森林跳舞。',
  '在海底，小鱼游到左边说“你也来跳舞吗？”，我转圈说“好呀！”，小鱼跳舞，星星飞到右边。',
  '在糖果城堡遇到小白兔，手拉手回家。',
]
const revisions = [
  '换到海底，收集 6 颗珍珠',
  '接住 5 颗星星就变大',
  '换成动画，先走到中间，再飞到右边',
  '去掉障碍',
  '在雪地遇见小狐狸，结局改成一起跳舞',
  '结局改成月亮终于睡着了！',
]
type Action = 'new' | 'append' | 'revise'
type Props = {
  tail: number
  story: Story
  id: string
  scene: Scene
  actors: Thing[]
  action: Action
  close: () => void
  apply: (book: Story, action: Action, after: number) => void
  random?: boolean
}
export function AuthorDialog({ story, tail, id, scene, actors, action, close, apply, random }: Props) {
  const [mode, select] = useState(action)
  const [after, useEnd] = useState(tail)
  const s = mode === 'append' && after >= 0 ? story.scenes[after] : scene
  const slots = connections(story).ends.filter(i => lastStop(story, i) === i)
  const [script, write] = useState('')
  const [pattern, setPattern] = useState<Pattern>('mystery')
  const [preview, show] = useState<Story | undefined>(() => (random ? inspiration(s.hero, s.place) : undefined))
  const [busy, wait] = useState(false)
  const [cloud, ask] = useState(false)
  const [method, mark] = useState('随机故事')
  const { status } = useStore()
  const revise = mode === 'revise'
  function create() {
    if (!script.trim()) return
    try {
      const draft = revise
        ? { scenes: [reviseScene(s, script, actors)] }
        : compose(script, s.hero, actors, s.place)
      show(draft)
      mark(revise ? '修改预览' : '本地编排')
    } catch (e) {
      notify(describe(e))
    }
  }
  async function writer() {
    if (busy || !script.trim()) return
    ask(false)
    wait(true)
    try {
      const reply = await send<Outline>(pathFor(id) + '/story', { prompt: script.trim(), cloud: true })
      show(fromOutline(reply, s.hero))
      mark('AI 编排')
    } catch (e) {
      notify(describe(e))
    } finally {
      wait(false)
    }
  }
  function roll(kind: Pattern = pattern) {
    setPattern(kind)
    const draft = inspiration(s.hero, preview?.scenes[0]?.place || s.place, kind)
    if (revise) select('new')
    show(draft)
    mark('随机故事')
  }
  return (
    <Modal
      title={preview ? '看看你的故事' : revise ? '说说想怎么改' : '我来讲故事'}
      close={close}
      cls="author-sheet"
    >
      {preview ? (
        <div className="draft-view">
          <div className="draft-intro">
            <span>{method}</span>
            <b>共 {preview.scenes.length} 幕</b>
            <div className="grow" />
            {method === '随机故事' && (
              <button onClick={() => roll()}>
                <Dices size={17} />
                再来一个
              </button>
            )}
          </div>
          {method === '随机故事' && (
            <div className="pillset pattern-pick">
              {keys(patterns).map(k => (
                <button key={k} aria-pressed={k === pattern} onClick={() => roll(k)}>
                  {patterns[k]}
                </button>
              ))}
            </div>
          )}
          <div className="draft-scenes" key={preview.scenes[0].id} tabIndex={0} aria-label="分镜预览">
            {preview.scenes.map((a, i) => (
              <section key={a.id}>
                <TinyScene scene={a} actors={actors} />
                <div>
                  <b>
                    {i + 1}. {a.title}
                  </b>
                  <small>{sceneHint(a)}</small>
                  <p>{a.intro || objective(a, actors)}</p>
                  {a.mode !== 'movie' && (
                    <p className="draft-summary">
                      {objective(a, actors)}
                      {a.objects.some(o => o.role === 'danger') ? ' · ' + a.lives + ' 次机会' : ''}
                    </p>
                  )}
                  {!!a.magic?.length && <p className="draft-ways">附带 {a.magic.length} 条世界法则</p>}
                  {!!a.exits.length && <p className="draft-ways">{a.exits.map(o => o.label).join(' / ')}</p>}
                  {a.finale && <p className="draft-ways">结尾动作 · {finaleName(a, actors)}</p>}
                  {revise && <p>结尾 · {a.finish || '故事结束'}</p>}
                </div>
              </section>
            ))}
          </div>
          {mode === 'append' && (
            <label className="append-spot">
              接在这里
              <select aria-label="续写哪条路" value={after} onChange={e => useEnd(+e.target.value)}>
                {slots.map(i => (
                  <option key={i} value={i}>
                    第 {i + 1} 幕 · {story.scenes[i].title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <p className="hint">
            {mode === 'new'
              ? '这会替换当前故事，画过的角色和历史版本都会保留。'
              : revise
                ? '只修改当前幕，其他幕不会改变。'
                : after < 0
                  ? '开场法则会直接跳到结局。请先关掉它。'
                  : story.scenes.length + preview.scenes.length > 12
                    ? '最多 12 幕，这次还可以加 ' + (12 - story.scenes.length) + ' 幕。'
                    : '这个结局会接上你写的续集，其他结局保持原样。'}
          </p>
          <div className="modal-buttons">
            <button className="secondary" onClick={() => show(undefined)}>
              <PencilLine size={16} />
              继续构思
            </button>
            <button
              className="primary"
              disabled={mode === 'append' && (after < 0 || story.scenes.length + preview.scenes.length > 12)}
              onClick={() => apply(preview, mode, after)}
            >
              <Check size={17} />
              {revise ? '应用到这一幕' : mode === 'append' ? '接到故事后面' : '用这个故事'}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="author-tabs">
            {(
              [
                ['new', '新故事'],
                ['append', '续写'],
                ['revise', '改这一幕'],
              ] as const
            ).map(([key, label]) => (
              <button key={key} disabled={busy} data-on={mode === key} onClick={() => select(key)}>
                {label}
              </button>
            ))}
          </div>
          <div className="tale-input">
            <textarea
              value={script}
              onChange={e => write(e.target.value)}
              rows={4}
              aria-label="我的想法"
              maxLength={1000}
              disabled={busy}
              placeholder={
                revise
                  ? '比如，换到森林，接住六个苹果就长大'
                  : '比如，小猫先在海底找三颗珍珠，然后到太空接星星，最后回家跳舞。'
              }
            />
            <div>
              <Speech accept={x => write((script + x).slice(0, 1000))} />
              <span>{revise ? '只改这一幕' : '用「然后」分幕，「或者」分支'}</span>
              <div className="grow" />
              <span>{script.length} / 1000</span>
            </div>
          </div>
          <div className="author-suggestions">
            <h4>
              <BookOpen size={16} />
              试试这样说
            </h4>
            {(revise ? revisions : examples).map(v => (
              <button key={v} onClick={() => write(v)} disabled={busy}>
                {v}
                <ChevronRight size={15} />
              </button>
            ))}
          </div>
          <p className="hint">
            {revise
              ? '可修改地点、玩法、目标、速度和结局。'
              : '本地会识别地点、动作和玩法，其他想法会留在旁白里。先看预览，再决定用不用。'}
          </p>
          <div className="modal-buttons">
            {!revise && (
              <button className="secondary" onClick={() => roll()} disabled={busy}>
                <Dices size={16} />
                随机故事
              </button>
            )}
            {!revise && status.model && (
              <button className="secondary" onClick={() => ask(true)} disabled={busy || !script.trim()}>
                {busy ? <LoaderCircle className="spin" size={16} /> : <Sparkles size={16} />}
                {busy ? '编排中…' : '请 AI 编排'}
              </button>
            )}
            <button className="primary" disabled={!script.trim() || busy} onClick={create}>
              {revise ? '预览修改' : '本地编排'}
              <ArrowRight size={17} />
            </button>
          </div>
          {cloud && (
            <Modal title="和家长一起确认" close={() => ask(false)}>
              <p className="hint">
                会把下面这段文字发送到设置的第三方模型服务，请先去掉真实姓名、住址等个人信息。画作和现有作品不会发送。服务可能产生费用。
              </p>
              <p className="quote-wish">{script}</p>
              <div className="modal-buttons">
                <button className="secondary" onClick={() => ask(false)}>
                  取消
                </button>
                <button className="primary" onClick={writer}>
                  <WandSparkles size={16} />
                  只发送这段文字
                </button>
              </div>
            </Modal>
          )}
        </>
      )}
    </Modal>
  )
}
export function NewPage({
  origin,
  scene,
  add,
  tell,
  close,
}: {
  origin?: Scene
  scene: Scene
  add: (s: Scene) => void
  tell: () => void
  close: () => void
}) {
  return (
    <Modal title="下一幕，去哪儿？" close={close} cls="new-page">
      <p className="hint">
        {origin ? '接在「' + origin.title + '」后面。' : '请先暂停让故事直接结束的开场法则。'}
      </p>
      <button onClick={() => add(blank(scene.hero))}>
        <PencilLine />
        <span>
          <b>从空白开始</b>
          <small>自己画背景、放道具、编动作</small>
        </span>
        <ChevronRight />
      </button>
      <button onClick={tell}>
        <BookOpen />
        <span>
          <b>讲一段续集</b>
          <small>写一句话，或者用声音说</small>
        </span>
        <ChevronRight />
      </button>
      <button
        onClick={() =>
          add({
            ...blank(scene.hero, scene.place),
            terrain: scene.terrain ?? scene.seed,
            biome: scene.biome,
            painting: scene.painting,
            paper: scene.paper,
            weather: scene.weather,
          })
        }
      >
        <Sparkles />
        <span>
          <b>用同一个背景</b>
          <small>保留画作，换个玩法</small>
        </span>
        <ChevronRight />
      </button>
    </Modal>
  )
}
