import { useState } from 'react'
import {
  ArrowRight,
  Plus,
  BookOpen,
  Check,
  Clock3,
  CloudRain,
  CloudSun,
  Heart,
  MoonStar,
  MousePointer2,
  MoveDiagonal,
  Pencil,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  Wand2,
  X,
  Smile,
  ArrowDownToLine,
  CloudSnow,
} from 'lucide-react'
import {
  actions,
  events,
  glyph,
  isActor,
  newId,
  ruleName,
  generateRules,
  type Rule,
  type WorldData,
  type Action,
  type Trigger,
  type Simulator,
} from './engine'
import { Modal, IconButton } from '../ui/shared'
import { art } from './Stage'
import { notify } from '../state'
const iconMap: Record<string, typeof Play> = {
  jump: ArrowDownToLine,
  tap: MousePointer2,
  timer: Clock3,
  rain: CloudRain,
  big: MoveDiagonal,
  night: MoonStar,
  day: Sun,
  sun: CloudSun,
  sleep: MoonStar,
  wake: Smile,
  rainbow: CloudSun,
  wings: Sparkles,
  heart: Heart,
  snow: CloudSnow,
  reset: RotateCcw,
}
export function Sign({ name }: { name: string }) {
  const pic = glyph(name)
  const Symbol = iconMap[name] || Wand2
  return pic ? (
    <img alt="" className="sign" src={art(pic)} />
  ) : (
    <span className={'sign icon-' + name}>
      <Symbol size={18} />
    </span>
  )
}
export function Builder({
  world,
  seed,
  save,
  remove,
  close,
}: {
  world: WorldData
  seed: Rule
  save: (r: Rule) => void
  remove: (r: Rule) => void
  close: () => void
}) {
  const [law, set] = useState(seed)
  const exists = world.rules.some(r => r.id === seed.id)
  const actors = world.things.filter(isActor)
  function apply() {
    if (!exists && world.rules.length >= 32) return notify('最多 32 条法则，试试修改已有的法则。')
    if (
      world.rules.some(
        r =>
          r.id !== law.id &&
          law.when === r.when &&
          r.then === law.then &&
          law.target === r.target &&
          (r.when !== 'timer' || law.seconds === r.seconds),
      )
    )
      return notify('已经有一条相同的法则啦，去书里找找看。')
    save(law)
  }
  return (
    <Modal title={exists ? '修改法则' : '创造新法则'} close={close} cls="rule-editor">
      <div className="law-title">
        <Sign name={law.when} />
        {ruleName(law).split(' → ')[0]}
        <ArrowRight size={17} />
        <Sign name={law.then} />
        {actions[law.then]}
      </div>
      <div className="who-line">
        <strong>选一个伙伴</strong>
        {actors.map(a => (
          <button key={a.id} onClick={() => set({ ...law, target: a.id })} data-on={law.target === a.id}>
            <img alt="" src={a.image || art('momo')} />
            {a.name}
          </button>
        ))}
      </div>
      <div className="book-section">
        <b>当</b>什么时候发生？
      </div>
      <div className="tiles">
        {(Object.keys(events) as Trigger[]).map(k => (
          <button key={k} data-on={law.when === k} onClick={() => set({ ...law, when: k })}>
            <Sign name={k} />
            {events[k]}
          </button>
        ))}
      </div>
      {law.when === 'timer' && (
        <label className="interval">
          每隔{' '}
          <input
            type="range"
            min={2}
            max={120}
            value={law.seconds}
            onChange={e => set({ ...law, seconds: Number(e.target.value) })}
          />
          {law.seconds} 秒
        </label>
      )}
      <div className="book-section">
        <b>就</b>世界会有什么变化？
      </div>
      <div className="tiles">
        {(Object.keys(actions) as Action[]).map(k => (
          <button key={k} data-on={law.then === k} onClick={() => set({ ...law, then: k })}>
            <Sign name={k} />
            {actions[k]}
          </button>
        ))}
      </div>
      <div className="modal-buttons">
        {exists && (
          <button className="danger-btn" onClick={() => remove(seed)}>
            <Trash2 size={16} />
            删除
          </button>
        )}
        <div className="grow" />
        <button className="primary" onClick={apply}>
          <Check size={17} />
          {exists ? '保存修改' : '写入法则书'}
        </button>
      </div>
    </Modal>
  )
}
export function LawBook({
  sim,
  edit,
  flip,
  fire,
  close,
  selected,
  preview,
}: {
  sim: Simulator
  edit: (r: Rule) => void
  flip: (r: Rule) => void
  fire: (r: Rule) => void
  close: () => void
  selected: string
  preview: boolean
}) {
  const rules = sim.world.rules
  const [tab, go] = useState(false)
  return (
    <aside className="law-book glass">
      <div className="book-head">
        <BookOpen size={22} strokeWidth={2.2} color="#7352e9" />
        <h2>法则之书</h2>
        <span>{rules.length}</span>
        <div className="grow" />
        <IconButton label="合上法则书" onClick={close}>
          <X size={18} />
        </IconButton>
      </div>
      <div className="book-tabs">
        <button data-on={!tab} onClick={() => go(false)}>
          我的法则
        </button>
        <button data-on={tab} onClick={() => go(true)}>
          发生了什么
        </button>
      </div>
      <div className="book-list">
        {tab ? (
          sim.log.length ? (
            sim.log.map((e, i) => {
              const source = rules.find(r => r.id === e.rule)
              return (
                <div className="event-log" key={i}>
                  <span>{e.at.toFixed(1)}s</span>
                  <div>
                    {e.message}
                    {source && !preview && (
                      <button className="event-open" onClick={() => edit(source)}>
                        <Pencil size={12} />
                        查看触发法则
                      </button>
                    )}
                  </div>
                </div>
              )
            })
          ) : (
            <p>试着点一下伙伴，看看哪条法则被触发。</p>
          )
        ) : rules.length ? (
          rules.map((r, i) => {
            const target = sim.world.things.find(t => t.id === r.target)!
            return (
              <div
                key={r.id}
                className={'law-card ' + (sim.last === r.id ? 'just-fired' : '')}
                data-on={r.enabled}
              >
                <div className="law-card-top">
                  <span className="law-no">#{String(i + 1).padStart(2, '0')}</span>
                  <span>{target.name}</span>
                  <div className="grow" />
                  <button
                    role="switch"
                    aria-label={'启用法则 ' + (i + 1)}
                    className="law-switch"
                    aria-checked={r.enabled}
                    disabled={preview}
                    onClick={() => flip(r)}
                  >
                    <i />
                  </button>
                </div>
                <button
                  className="two-tiles"
                  disabled={preview}
                  onClick={() => edit(r)}
                  aria-label={'修改法则 ' + ruleName(r)}
                >
                  <div>
                    <Sign name={r.when} />
                    {r.when === 'timer' ? r.seconds + ' 秒一次' : events[r.when]}
                  </div>
                  <ArrowRight size={14} />
                  <div>
                    <Sign name={r.then} />
                    {actions[r.then]}
                  </div>
                </button>
                <div className="card-actions">
                  <button onClick={() => fire(r)} disabled={!r.enabled}>
                    <Play size={12} fill="currentColor" />
                    试一试
                  </button>
                  <button disabled={preview} onClick={() => edit(r)}>
                    <Pencil size={12} />
                    编辑
                  </button>
                </div>
              </div>
            )
          })
        ) : (
          <p>法则书还是空的，给团子加条有趣的法则吧。</p>
        )}
      </div>
      {!preview && (
        <button
          className="add-rule"
          onClick={() =>
            edit({ id: newId(), target: selected, when: 'carrot', then: 'shrink', enabled: true, seconds: 10 })
          }
        >
          <Plus size={18} />
          创造新法则
        </button>
      )}
    </aside>
  )
}
export function Behind({ world, close }: { world: WorldData; close: () => void }) {
  return (
    <Modal title="魔法揭秘" cls="behind" close={close}>
      <h3>原来，我已经会编程了！</h3>
      <p className="hint">
        画一个角色，就有了一个对象。每条「当……就……」都是一个事件和一段动作。试一试，没按想法发生就改一改，这叫调试。
      </p>
      <div className="mappings">
        {world.rules.map(r => (
          <div key={r.id}>
            <b>{ruleName(r)}</b>
            <code>
              {r.when} → {r.then}
            </code>
          </div>
        ))}
      </div>
      <p className="hint">下面这些 JavaScript 会在导出的小岛里注册你的规则。最后一个值表示法则是否开启。</p>
      <pre>{generateRules(world)}</pre>
      <button onClick={close} className="primary">
        回去再试试 <ArrowRight size={15} />
      </button>
    </Modal>
  )
}
