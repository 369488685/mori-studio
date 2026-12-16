import { useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronDown,
  Clapperboard,
  Dices,
  Gamepad2,
  GitFork,
  Images,
  Minus,
  Paintbrush,
  Palette,
  Plus,
  Shapes,
  Shuffle,
  Sparkles,
  Trash2,
  X,
  WandSparkles,
} from 'lucide-react'
import { IconButton } from '../../ui/shared'
import { notify } from '../../state'
import { type Thing } from '../engine'
import { changeMode, freshPoint, piece, step } from './author'
import {
  gestures,
  biomes,
  keys,
  effects,
  items,
  modes,
  motions,
  objective,
  places,
  roles,
  skies,
  sourceName,
  type Beat,
  type Biome,
  type Game,
  type Piece,
  type Role,
  type Scene,
  type Setting,
  type Source,
  type Story,
  type Way,
} from './model'
import { Backdrop, picture } from './Stage'
import { essential } from './director'
import { planetNames, planetName } from './landscape'
import { PlotCard } from './PlotCard'
import { MagicBook } from './MagicBook'

const sections = {
  plot: ['剧情', BookOpen],
  scene: ['场景', Images],
  game: ['玩法', Gamepad2],
  items: ['道具', Shapes],
  magic: ['法则', WandSparkles],
} as const
export type Section = keyof typeof sections
export type Change = (change: Partial<Scene>, message: string, group?: boolean) => boolean
type Props = {
  story: Story
  pos: number
  actors: Thing[]
  selected: string
  tab: Section
  beat: number
  onTab: (key: Section) => void
  update: Change
  trace: () => void
  drawItem: (role: Role, name?: string) => void
  select: (id: string) => void
  pickBeat: (i: number) => void
  paint: () => void
  cast: () => void
  write: () => void
  addBranch: () => void
}
function Counter({
  name,
  value,
  min = 1,
  max = 30,
  set,
}: {
  name: string
  value: number
  min?: number
  max?: number
  set: (n: number) => void
}) {
  return (
    <div className="rule-counter">
      <b>{name}</b>
      <IconButton label={name + '减少'} disabled={value <= min} onClick={() => set(value - 1)}>
        <Minus size={15} />
      </IconButton>
      <input
        aria-label={name}
        type="number"
        min={min}
        max={max}
        value={value}
        onFocus={e => e.target.select()}
        onChange={e => set(Math.max(min, Math.min(max, Math.floor(+e.target.value))))}
      />
      <IconButton label={name + '增加'} disabled={value >= max} onClick={() => set(value + 1)}>
        <Plus size={15} />
      </IconButton>
    </div>
  )
}
function Plot({ story, pos, actors, update, cast, write, addBranch, drawItem }: Props) {
  const s = story.scenes[pos],
    hero = actors.find(a => a.id === s.hero)!
  const next = story.scenes.slice(pos + 1)
  const [edit, set] = useState(-1)
  function change(i: number, part: Partial<Way>) {
    update({ exits: s.exits.map((e, j) => (j === i ? { ...e, ...part } : e)) }, '编辑分支', !!part.label)
  }
  return (
    <div className="edit-fields">
      <button className="cast-row" onClick={cast}>
        <img src={hero.image || './art/momo.webp'} alt="" />
        <span>
          <small>这一幕的主角</small>
          <b>{hero.name}</b>
        </span>
        <i />
        {hero.kind === 'doodle' ? '美化 / 换人' : '换主角'}
        <ChevronDown size={15} />
      </button>
      <label>
        <b>故事从这里开始</b>
        <textarea
          aria-label="开场旁白"
          maxLength={200}
          value={s.intro}
          placeholder="在海边遇到一只小白兔…"
          rows={2}
          onChange={e => update({ intro: e.target.value }, '修改开场旁白', true)}
        />
      </label>
      <label>
        <b>{s.mode === 'movie' ? '演完以后' : '过关以后'}</b>
        <textarea
          aria-label="结尾旁白"
          maxLength={120}
          value={s.finish}
          rows={2}
          placeholder="手拉手回家，或一起跳舞…"
          onChange={e => update({ finish: e.target.value }, '修改结尾旁白', true)}
        />
      </label>
      <PlotCard scene={s} update={update} actors={actors} draw={name => drawItem('friend', name)} />
      <div className="branch-box">
        <div className="field-line">
          <GitFork size={17} />
          <b>接下来去哪儿？</b>
          <i />
          {s.exits.length < 3 && (
            <button
              onClick={() => {
                if (!next.length) {
                  addBranch()
                  return
                }
                const dest = next.find(n => !s.exits.some(e => e.to === n.id))
                if (
                  update(
                    {
                      exits: [
                        ...s.exits,
                        { label: dest ? '去' + dest.title.slice(0, 38) : '留在这里', to: dest?.id || 'end' },
                      ],
                    },
                    '加一个故事分支',
                  )
                )
                  set(s.exits.length)
              }}
            >
              <Plus size={14} />
              加分支
            </button>
          )}
        </div>
        {!s.exits.length && (
          <p className="side-note">
            {next.length ? '会按顺序到下一幕。加分支，让玩家自己选。' : '这里是结局。再加一幕，故事就能继续。'}
          </p>
        )}
        {s.exits.map((e, i) => (
          <section className="way" key={i}>
            <button aria-label={'编辑分支 ' + (i + 1)} onClick={() => set(i === edit ? -1 : i)}>
              <span>{String.fromCharCode(65 + i)}</span>
              <b>{e.label || '给选择起名'}</b>
              <small>
                {e.to === 'end' ? '结局' : '第 ' + (1 + story.scenes.findIndex(a => a.id === e.to)) + ' 幕'}
              </small>
              <ChevronDown size={15} />
            </button>
            {edit === i && (
              <div className="way-edit">
                <input
                  aria-label="选项内容"
                  maxLength={48}
                  value={e.label}
                  onChange={ev => change(i, { label: ev.target.value })}
                  onBlur={() => {
                    if (!e.label.trim()) change(i, { label: '出发' })
                  }}
                />
                <div className="field-line">
                  <select
                    aria-label="前往哪一幕"
                    value={e.to}
                    onChange={ev => change(i, { to: ev.target.value })}
                  >
                    {next.map((n, j) => (
                      <option key={n.id} value={n.id}>
                        第 {pos + j + 2} 幕 · {n.title}
                      </option>
                    ))}
                    <option value="end">结束故事</option>
                  </select>
                  <IconButton
                    label="移除分支"
                    onClick={() => {
                      update({ exits: s.exits.filter((_, j) => i !== j) }, '移除一个分支')
                      set(-1)
                    }}
                  >
                    <Trash2 size={16} />
                  </IconButton>
                </div>
              </div>
            )}
          </section>
        ))}
        {s.exits.length < 3 && next.length > 0 && (
          <button className="add-line" onClick={addBranch}>
            <Plus size={15} />
            新建一幕作为分支
          </button>
        )}
      </div>
      <button className="tweak" onClick={write}>
        <Sparkles size={16} />
        一句话改这一幕
      </button>
    </div>
  )
}
function SetDesign({ story, pos, update, paint }: Props) {
  const s = story.scenes[pos]
  function planet(theme?: number, terrainType?: Biome) {
    const n = planetNames.length
    const terrain =
      Math.floor(Math.random() * Math.floor(2147483647 / n)) * n + (theme ?? Math.floor(Math.random() * n))
    const styles = keys(biomes)
    const biome = terrainType ?? styles[Math.floor(Math.random() * styles.length)]
    update(
      { place: 'dream', weather: s.place === 'dream' ? s.weather : 'clear', terrain, biome },
      '生成星球 · ' + planetName(terrain) + ' · ' + biomes[biome],
    )
  }
  function choose(place: Setting) {
    if (place === 'dream') return planet()
    update(
      {
        place,
        weather:
          place === 'ocean'
            ? 'bubble'
            : place === 'space'
              ? 'spark'
              : place === 'snow'
                ? 'snow'
                : place === 'shore'
                  ? 'sunset'
                  : 'clear',
      },
      '换到' + places[place],
    )
  }
  return (
    <div className="edit-fields">
      <div className="field-line">
        <b>想去哪儿？</b>
        <i />
        <button
          onClick={() => {
            const pool = keys(places).filter(k => k !== 'paper' && k !== s.place)
            choose(pool[Math.floor(Math.random() * pool.length)])
          }}
        >
          <Dices size={16} />
          随机场景
        </button>
      </div>
      <div className="set-grid">
        {keys(places)
          .filter(k => k !== 'dream')
          .map(k => (
            <button key={k} aria-pressed={s.place === k} onClick={() => choose(k)}>
              {k === 'paper' ? (
                <span className="paper-card">
                  <Paintbrush size={24} />
                </span>
              ) : (
                <span className="tiny-scene">
                  <Backdrop still scene={{ ...s, place: k, weather: 'clear', painting: '' }} />
                </span>
              )}
              {places[k]}
            </button>
          ))}
      </div>
      <button className="planet-roll" aria-label="生成幻想星球" onClick={() => planet()}>
        <span className="tiny-scene">
          <Backdrop still scene={{ ...s, place: 'dream', weather: 'clear', painting: '' }} />
        </span>
        <span>
          <b>{s.place === 'dream' ? planetName(s.terrain ?? s.seed) + ' · 再造一颗' : '生成幻想星球'}</b>
          <small>{s.place === 'dream' ? '点地形或颜色，重新生成' : '浮岛、星环、珊瑚、山谷'}</small>
        </span>
        <Dices size={20} />
      </button>
      {s.place === 'dream' && (
        <>
          <div className="pillset planet-choices planet-biomes" aria-label="星球地形">
            {keys(biomes).map(k => (
              <button
                key={k}
                aria-pressed={(s.biome ?? 'valley') === k}
                onClick={() => planet((s.terrain ?? s.seed) % planetNames.length, k)}
              >
                {biomes[k]}
              </button>
            ))}
          </div>
          <div className="pillset planet-choices" aria-label="星球颜色">
            {planetNames.map((name, i) => (
              <button
                key={name}
                aria-pressed={(s.terrain ?? s.seed) % planetNames.length === i}
                onClick={() => planet(i, s.biome ?? 'valley')}
              >
                <span aria-hidden className={'color-sample sample-' + i} />
                {name}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="field-line">
        <button className="tweak" onClick={paint}>
          <Palette size={17} />
          {s.painting ? '继续画场景' : '自己画场景'}
        </button>
        {s.place === 'paper' && (
          <label className="paper-color">
            纸色
            <input
              type="color"
              value={s.paper}
              onChange={e => update({ paper: e.target.value }, '给画纸换个颜色', true)}
            />
          </label>
        )}
        {s.painting && (
          <IconButton label="移除背景画" onClick={() => update({ painting: '' }, '移除背景画')}>
            <Trash2 size={16} />
          </IconButton>
        )}
      </div>
      <div>
        <b>天气和时间</b>
        <div className="pillset">
          {keys(skies).map(k => (
            <button
              key={k}
              aria-pressed={k === s.weather}
              onClick={() => update({ weather: k }, '变成' + skies[k])}
            >
              {skies[k]}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
function Movie({ story, pos, beat, pickBeat, update, trace, actors }: Props) {
  const s = story.scenes[pos]
  const i = Math.min(beat, s.steps.length - 1),
    b = s.steps[i]
  function change(part: Partial<Beat>, group = false) {
    update(
      { steps: s.steps.map((v, j) => (j === i ? { ...v, ...part } : v)) },
      '编辑第 ' + (i + 1) + ' 个动作',
      group,
    )
  }
  function move(k: number) {
    const steps = s.steps.slice()
    steps.splice(k, 0, ...steps.splice(i, 1))
    update({ steps }, '调整动作顺序')
    pickBeat(k)
  }
  return (
    <>
      <div>
        <div className="field-line">
          <Clapperboard size={17} />
          <b>动作和台词</b>
          <i />
          <button
            disabled={s.steps.length >= 10}
            onClick={() => {
              const next = step('jump', '', b.x > 50 ? 26 : 76, 66)
              update({ steps: [...s.steps, next] }, '添加动画动作')
              pickBeat(s.steps.length)
            }}
          >
            <Plus size={16} />
            加动作
          </button>
        </div>
        <div className="pillset">
          {s.steps.map((v, j) => (
            <button key={j} aria-pressed={j === i} onClick={() => pickBeat(j)}>
              {j + 1} · {gestures[v.pose]}
            </button>
          ))}
        </div>
      </div>
      <div className="action-block">
        <div className="field-line">
          <b>动作 {i + 1}</b>
          <i />
          <IconButton label="动作前移" onClick={() => move(i - 1)} disabled={i === 0}>
            <ArrowUp size={15} />
          </IconButton>
          <IconButton label="动作后移" onClick={() => move(i + 1)} disabled={i === s.steps.length - 1}>
            <ArrowDown size={15} />
          </IconButton>
          <IconButton
            label="删除动作"
            onClick={() => {
              update({ steps: s.steps.filter((_, j) => i !== j) }, '移除一个动作')
              pickBeat(Math.max(0, i - 1))
            }}
            disabled={s.steps.length === 1}
          >
            <Trash2 size={15} />
          </IconButton>
        </div>
        {!!s.objects.length && (
          <label>
            <b>这次谁来演？</b>
            <select
              aria-label="动作演员"
              value={b.actor || ''}
              onChange={e => change({ actor: e.target.value || null })}
            >
              <option value="">主角 · {actors.find(a => a.id === s.hero)?.name}</option>
              {s.objects.map((o, j) => (
                <option key={o.id} value={o.id}>
                  {j + 1}. {sourceName(o.source, actors)}
                </option>
              ))}
            </select>
          </label>
        )}
        <select
          aria-label="角色动作"
          value={b.pose}
          onChange={e => change({ pose: e.target.value as Beat['pose'] })}
        >
          {keys(gestures).map(p => (
            <option key={p} value={p}>
              {gestures[p]}
            </option>
          ))}
        </select>
        <textarea
          placeholder="这时候，它说了什么？"
          rows={2}
          maxLength={90}
          aria-label="动作台词"
          value={b.line}
          onChange={e => change({ line: e.target.value }, true)}
        />
        <Counter name="持续秒数" max={20} value={b.duration} set={n => change({ duration: n })} />
        <button className="tweak" onClick={trace}>
          <Paintbrush size={16} />
          {b.path?.length ? '重画路线' : '画运动路线'}
        </button>
        <p className="side-note">把舞台上半透明的演员拖到终点，或直接点一下想去的地方。</p>
      </div>
    </>
  )
}
function collectibles(story: Story, pos: number) {
  return Array.from(
    new Set(
      story.scenes
        .slice(0, pos + 1)
        .flatMap(a =>
          (a.magic || []).filter(m => m.then === 'gift' && m.enabled).map(m => m.gift?.trim() || ''),
        )
        .filter(Boolean),
    ),
  )
}
function Rules(props: Props) {
  const { story, pos, update, onTab, actors } = props
  const s = story.scenes[pos]
  function mode(k: Game) {
    update(changeMode(s, k), '改成' + modes[k])
  }
  return (
    <div className="edit-fields">
      <div>
        <b>这一幕怎么玩？</b>
        <div className="pillset game-pick">
          {keys(modes).map(k => (
            <button aria-pressed={k === s.mode} key={k} onClick={() => mode(k)}>
              {modes[k]}
            </button>
          ))}
        </div>
        <p className="side-note">
          {objective(s, props.actors)}。
          {s.mode === 'catch'
            ? '宝物和障碍会从天而降。'
            : s.mode === 'find'
              ? '收满目标数量就能过关。'
              : s.mode === 'dodge'
                ? '障碍会从上方和侧面出现。'
                : s.mode === 'explore'
                  ? '你可以为每个道具发明一种反应，还可以把背包带到下一幕。'
                  : '主角会按顺序完成动作。'}
        </p>
      </div>
      {s.mode === 'movie' ? (
        <Movie {...props} />
      ) : s.mode === 'explore' ? (
        <>
          {s.objects.some(o => o.role === 'friend') && (
            <label>
              <b>走到谁身边就过关？</b>
              <select
                aria-label="相遇目标"
                value={s.meet || ''}
                onChange={e => update({ meet: e.target.value || null, goal: '' }, '修改相遇目标')}
              >
                <option value="">不用相遇</option>
                {s.objects
                  .filter(o => o.role === 'friend')
                  .map((o, i) => (
                    <option key={o.id} value={o.id}>
                      {sourceName(o.source, actors)} · {i + 1}
                    </option>
                  ))}
              </select>
            </label>
          )}
          {!s.meet && (
            <label>
              <b>拿到什么才能过关？</b>
              <select
                aria-label="探索目标"
                value={s.goal || ''}
                onChange={e => update({ goal: e.target.value }, '修改探索目标')}
              >
                <option value="">由玩家决定什么时候离开</option>
                {Array.from(new Set([...collectibles(story, pos), ...(s.goal ? [s.goal] : [])])).map(g => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
          )}
          {s.goal && !collectibles(story, pos).includes(s.goal) && (
            <p className="spell-error">找不到送出「{s.goal}」的法则，换个目标或加一条法则吧。</p>
          )}
          <button className="tweak" onClick={() => onTab('items')}>
            <Shapes size={17} />
            摆上可以点的道具
          </button>
          <button className="tweak" onClick={() => onTab('magic')}>
            <WandSparkles size={17} />
            点到道具后会怎样？
          </button>
          <p className="side-note">
            {s.meet
              ? '拖动伙伴就能改变相遇地点。过关后会演出你在剧情里安排的结尾。'
              : '在法则里选择「装进背包」，给宝贝起名，就能在这里把它选为目标。'}
          </p>
        </>
      ) : (
        <>
          {s.mode === 'dodge' ? (
            <Counter
              name="坚持秒数"
              value={s.seconds}
              min={5}
              max={120}
              set={n => update({ seconds: n }, '修改坚持时间')}
            />
          ) : (
            <Counter name="收集数量" value={s.target} set={n => update({ target: n }, '修改通关数量')} />
          )}
          {s.objects.some(p => p.role === 'danger') && (
            <Counter name="生命值" max={9} value={s.lives} set={n => update({ lives: n }, '调整生命值')} />
          )}
          {s.mode !== 'find' && (
            <div>
              <b>掉落速度</b>
              <div className="pillset">
                {['慢慢来', '刚刚好', '快一点'].map((n, i) => (
                  <button
                    key={n}
                    aria-pressed={s.speed === i + 1}
                    onClick={() => update({ speed: (i + 1) as Scene['speed'] }, '改变速度')}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}
          {s.mode !== 'dodge' && (
            <div>
              <b>每次收到宝物，就……</b>
              <div className="pillset">
                {keys(effects).map(k => (
                  <button
                    key={k}
                    aria-pressed={s.effect === k}
                    onClick={() => update({ effect: k }, '收到宝物就' + effects[k])}
                  >
                    {effects[k]}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button className="tweak" onClick={() => onTab('items')}>
            <Shapes size={17} />
            布置宝物和障碍
          </button>
        </>
      )}
      <button className="tweak" onClick={props.write}>
        <Sparkles size={16} />
        一句话改这一幕
      </button>
    </div>
  )
}
function Pieces({ story, pos, update, selected, select, actors, drawItem }: Props) {
  const s = story.scenes[pos]
  const current = s.objects.find(o => o.id === selected)
  const [role, choose] = useState<Role>(
    s.mode === 'movie' || s.mode === 'explore' ? 'friend' : s.mode === 'dodge' ? 'danger' : 'prize',
  )
  const [swap, replace] = useState(false)
  const change = (part: Partial<Piece>, group = false) => {
    if (!current) return
    const objects = s.objects.map(o => (o.id === current.id ? { ...o, ...part } : o))
    if (essential({ ...s, objects })) {
      notify('先加一个同类道具，再改这个吧。')
      return
    }
    update({ objects }, '修改' + sourceName(current.source, actors), group)
  }
  function add(src: Source) {
    if (current && swap) {
      change({ source: src })
      replace(false)
      return
    }
    if (s.objects.length >= 32) {
      notify('舞台有点挤啦，先移走一个道具。')
      return
    }
    const p = piece(role, src, freshPoint(s))
    update({ objects: [...s.objects, p] }, '增加' + sourceName(src, actors))
    select(p.id)
  }
  const available = keys(roles).filter(k =>
    s.mode !== 'movie' ? s.mode !== 'dodge' || k !== 'prize' : k === 'decoration' || k === 'friend',
  )
  return (
    <div className="edit-fields">
      {current && (
        <div className="action-block">
          <div className="field-line">
            <img className="item-icon" alt="" src={picture(current.source, actors)} />
            <b>{sourceName(current.source, actors)}</b>
            <i />
            <button onClick={() => replace(!swap)}>
              <Shuffle size={14} />
              {swap ? '取消换图' : '换图'}
            </button>
            <IconButton
              label="删除道具"
              onClick={() => {
                if (update({ objects: s.objects.filter(o => o.id !== selected) }, '移走道具')) select('')
              }}
            >
              <Trash2 size={15} />
            </IconButton>
            <IconButton
              label="取消选中"
              onClick={() => {
                select('')
                replace(false)
              }}
            >
              <X size={16} />
            </IconButton>
          </div>
          <div className="field-line">
            <select
              aria-label="道具用途"
              value={current.role}
              onChange={e => change({ role: e.target.value as Role })}
            >
              {keys(roles)
                .filter(k => available.includes(k) || k === current.role)
                .map(k => (
                  <option value={k} key={k}>
                    {roles[k]}
                  </option>
                ))}
            </select>
            <select
              aria-label="道具动作"
              value={current.move}
              onChange={e => change({ move: e.target.value as Piece['move'] })}
            >
              {keys(motions).map(k => (
                <option value={k} key={k}>
                  {motions[k]}
                </option>
              ))}
            </select>
          </div>
          <label className="size-line">
            大小
            <input
              aria-label="道具大小"
              type="range"
              min="4"
              max="34"
              value={current.size}
              onChange={e => change({ size: +e.target.value }, true)}
            />
          </label>
          {current.role !== 'decoration' && (
            <input
              aria-label="道具台词"
              maxLength={52}
              value={current.line}
              placeholder={current.role === 'friend' ? '给伙伴一句台词…' : '碰到时，主角说…'}
              onChange={e => change({ line: e.target.value }, true)}
            />
          )}
        </div>
      )}
      <div>
        <b>{current && swap ? '选一张图来替换' : '要加什么？'}</b>
        {!(current && swap) && (
          <div className="pillset">
            {available.map(k => (
              <button key={k} aria-pressed={role === k} onClick={() => choose(k)}>
                {roles[k]}
              </button>
            ))}
          </div>
        )}
        <p className="side-note">
          点图放到舞台，拖动换位置。
          {s.mode === 'movie' ? '动画中宝物和障碍会成为装饰。' : '金圈是宝物，红圈是障碍。'}
        </p>
      </div>
      {!(current && swap) && (
        <button className="tweak" disabled={s.objects.length >= 32} onClick={() => drawItem(role)}>
          <Palette size={16} />
          自己画道具
        </button>
      )}
      <div className="item-library">
        {[...actors.filter(a => a.kind === 'doodle').map(a => ('@' + a.id) as Source), ...keys(items)].map(
          k => (
            <button
              key={k}
              onClick={() => add(k)}
              aria-label={(current && swap ? '换成' : '放入') + sourceName(k, actors)}
            >
              <img src={picture(k, actors)} alt="" />
              <span>{sourceName(k, actors)}</span>
            </button>
          ),
        )}
      </div>
    </div>
  )
}
export function Inspector(props: Props) {
  const tab = props.tab
  const Magic = MagicBook
  const Panel = tab === 'magic' ? null : { plot: Plot, scene: SetDesign, game: Rules, items: Pieces }[tab]
  return (
    <div className="inspector">
      <div className="inspector-nav">
        {keys(sections).map(k => {
          const [label, Icon] = sections[k]
          return (
            <button key={k} aria-pressed={k === tab} onClick={() => props.onTab(k)}>
              <Icon size={16} />
              {label}
            </button>
          )
        })}
      </div>
      {Panel ? (
        <Panel key={props.story.scenes[props.pos].id + props.story.scenes[props.pos].mode} {...props} />
      ) : (
        <Magic
          gifts={collectibles(props.story, props.pos)}
          key={props.story.scenes[props.pos].id}
          s={props.story.scenes[props.pos]}
          update={props.update}
          actors={props.actors}
          following={props.story.scenes.slice(props.pos + 1)}
        />
      )}
    </div>
  )
}
