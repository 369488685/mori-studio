import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Check, FileDown, FlaskConical, Play, RotateCcw, Pause } from 'lucide-react'
import { type WorldData, ruleName } from './engine'
import {
  experiments,
  applyTrial,
  prepare,
  runTrial,
  trialOutcome,
  type Experiment,
  type Snapshot,
} from './experiments'
import { Modal } from '../ui/shared'
import { notify } from '../state'
import { art } from './Stage'
import { Sign } from './Book'
import './lab.css'

function Trial({
  on,
  shot,
  name,
  img,
  finished,
  experiment,
}: {
  on: boolean
  shot: Snapshot
  name: string
  img: string
  finished: boolean
  experiment: Experiment
}) {
  const { actor: a } = shot
  const pose = {
    width: Math.min(41, 20 * a.size) + '%',
    left: a.won ? '40%' : a.blocked ? '48%' : '57%',
    bottom: shot.flight ? '52%' : shot.leap ? '36%' : '21%',
    transform: 'translateX(-50%) rotate(' + (a.rest ? -40 : 0) + 'deg)',
    opacity: a.won ? 0.45 : 1,
  }
  return (
    <div className={'trial ' + (on ? 'enabled' : 'disabled')}>
      <div className="lab-caption">
        <i />
        <b>{on ? '打开法则' : '关掉法则'}</b>
        <small>{shot.hits} 次</small>
      </div>
      <div className={'test-sky ' + shot.theme}>
        {shot.rainbow && <div className="test-arc" />}
        <img className="test-cloud" src={art('puff')} alt="" />
        <img className="test-land" src={art('island')} alt="" />
        <img className="test-hero" src={img} alt={name} style={pose} />
        {shot.weather === 'rain' && <div className="test-drizzle" />}
        {shot.item && <img className="test-snack" src={art(shot.item)} alt="" />}
        {a.won && <span className="test-won">♥</span>}
      </div>
      <div className="lab-log">{finished ? <strong>{trialOutcome(shot, experiment)}</strong> : shot.log}</div>
      <div className="lab-figures">
        <small>大小 ×{a.size.toFixed(2)}</small>
        <small>
          {a.rest
            ? '睡觉中'
            : shot.flight
              ? '飞起来啦'
              : a.blocked
                ? '卡住啦'
                : a.won
                  ? '回家啦'
                  : shot.weather === 'rain'
                    ? '下雨中'
                    : '在岛上'}
        </small>
      </div>
    </div>
  )
}
export function Lab({
  world,
  selected,
  close,
  keep,
}: {
  world: WorldData
  selected: string
  close: () => void
  keep: (w: WorldData, message: string) => Promise<boolean>
}) {
  const [experiment, select] = useState<Experiment>('door')
  const [custom, pick] = useState(world.rules[0]?.id)
  const [frame, set] = useState(0),
    [active, play] = useState(false),
    [chosen, guess] = useState<boolean>(),
    [saving, busy] = useState(false)
  const setUp = useMemo(
    () => prepare(world, selected, experiment, custom),
    [world, selected, experiment, custom],
  )
  const pair = useMemo(
    () => [runTrial(setUp, experiment, false), runTrial(setUp, experiment, true)],
    [setUp, experiment],
  )
  const len = pair[0].length - 1
  const actor = world.things.find(t => t.id === setUp.focus)!
  const speed = Math.max(1, Math.ceil(len / 85))
  const finished = frame === len
  const current = Math.min(frame, len)
  useEffect(() => {
    if (!active) return
    if (finished) {
      play(false)
      return
    }
    const id = window.setTimeout(() => set(f => Math.min(len, f + speed)), 75)
    return () => clearTimeout(id)
  }, [active, frame, finished, len, speed])
  function reset() {
    play(false)
    guess(undefined)
    set(0)
  }
  async function apply(enable: boolean) {
    const next = applyTrial(world, setUp, enable)
    if (next.rules.length > 32) {
      notify('法则书满了，先移走几条再试吧。')
      return
    }
    busy(true)
    if (await keep(next, '小小实验室 · ' + (enable ? '打开' : '关掉') + ruleName(setUp.rule))) close()
    busy(false)
  }
  async function saveCard() {
    busy(true)
    try {
      const { makeCard } = await import('./card')
      await makeCard(experiment, pair, setUp.rule, actor.image || art(actor.kind), chosen)
      notify('已保存实验卡，里面有伙伴的样子和两次实验结果。')
    } catch {
      notify('实验卡暂时没画好，请重新试试。')
    } finally {
      busy(false)
    }
  }
  const last = pair[1][len]
  const firstHit = pair[1].findIndex(s => s.hits > 0)
  const question =
    experiment === 'door'
      ? '猜猜，哪边的伙伴能走进门？'
      : experiment === 'rain'
        ? '猜猜，哪边会再次下雨？'
        : '猜猜，哪边会触发这条法则？'
  const note =
    experiment === 'door'
      ? '糖果让伙伴变大，萝卜能让它变小。再想一种进门的办法吧。'
      : experiment === 'rain'
        ? '雨长出蘑菇，蘑菇让伙伴飞上云，碰到云又下雨。小岛会在绕太多圈时帮你停下来。'
        : '两边做了相同的动作，只改变一条法则。点进度条，可以回看变化发生的那一刻。'
  const change = setUp.rule
  const needsApply = (on: boolean) =>
    JSON.stringify(applyTrial(world, setUp, on).rules) !== JSON.stringify(world.rules)
  return (
    <Modal title="小小实验室" cls="lab-panel" close={close}>
      <div className="lab-pills">
        {experiments.map(s => (
          <button
            key={s.id}
            disabled={s.id === 'custom' && !world.rules.length}
            data-on={experiment === s.id}
            onClick={() => {
              reset()
              select(s.id)
            }}
          >
            <img src={art(s.pic)} alt="" />
            {s.title}
          </button>
        ))}
      </div>
      {experiment === 'custom' ? (
        <select
          className="input"
          aria-label="实验法则"
          value={custom}
          onChange={e => {
            reset()
            pick(e.target.value)
          }}
        >
          {world.rules.map(r => (
            <option key={r.id} value={r.id}>
              {world.things.find(t => t.id === r.target)?.name} · {ruleName(r)}
            </option>
          ))}
        </select>
      ) : (
        <div className="lab-change">
          <Sign name={change.when} />
          {ruleName(change).split(' → ')[0]}
          <ArrowRight size={15} />
          <Sign name={change.then} />
          {ruleName(change).split(' → ')[1]}
        </div>
      )}
      <div className="trials">
        {pair.map((shots, i) => (
          <Trial
            key={i}
            on={!!i}
            shot={shots[current]}
            img={actor.image || art(actor.kind)}
            name={actor.name}
            finished={finished}
            experiment={experiment}
          />
        ))}
      </div>
      <div className="lab-control">
        <button
          className="secondary"
          aria-label={active ? '暂停实验' : finished ? '重播实验' : '开始实验'}
          onClick={() => {
            if (finished) set(0)
            play(!active)
          }}
        >
          {active ? <Pause size={16} /> : finished ? <RotateCcw size={16} /> : <Play size={16} />}
        </button>
        <input
          type="range"
          min={0}
          max={len}
          aria-label="实验进度"
          value={current}
          onChange={e => {
            play(false)
            set(+e.target.value)
          }}
        />
        <small>{(current / 10).toFixed(1)} 秒</small>
      </div>
      {!finished ? (
        <div className="prediction">
          <b>
            {chosen === undefined
              ? question
              : '你猜的是' + (chosen ? '右边' : '左边') + '，一起看看会发生什么。'}
          </b>
          {chosen === undefined && (
            <div>
              <button
                className="secondary"
                onClick={() => {
                  guess(false)
                  play(true)
                }}
              >
                左边
              </button>
              <button
                className="primary"
                onClick={() => {
                  guess(true)
                  play(true)
                }}
              >
                右边
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="discovery">
          <div>
            <FlaskConical size={18} />
            <b>
              {chosen === undefined
                ? '你发现了什么？'
                : chosen && last.hits
                  ? '和你的猜想一样！'
                  : '又发现了一个秘密！'}
            </b>
            {firstHit >= 0 && (
              <button
                className="first-moment"
                onClick={() => {
                  play(false)
                  set(firstHit)
                }}
              >
                看第一次触发 · {pair[1][firstHit].at.toFixed(1)} 秒
              </button>
            )}
          </div>
          <p>{note}</p>
        </div>
      )}
      <p className="hint lab-guide">
        {experiment === 'custom' ? '实验会模拟选中法则的触发条件。' : '这是独立的实验小岛。'}
        {experiment === 'door' ? ' 两边吃糖都会长大。' : experiment === 'rain' ? ' 两边都能长蘑菇和飞。' : ''}
        回到小岛前，你可以决定是否把实验法则带回去。
      </p>
      {finished && (
        <div className="lab-result">
          <button
            className="secondary"
            title="包含伙伴的画作，保存在这台设备上"
            disabled={saving}
            onClick={saveCard}
          >
            <FileDown size={15} />
            保存实验卡
          </button>
          <button className="retry-guess" onClick={reset}>
            再猜一次
          </button>
          <div className="grow" />
          {needsApply(false) && (
            <button className="secondary" disabled={saving} onClick={() => apply(false)}>
              保留左边
            </button>
          )}
          {needsApply(true) && (
            <button className="primary" disabled={saving} onClick={() => apply(true)}>
              <Check size={15} />
              把右边带回小岛
            </button>
          )}
        </div>
      )}
    </Modal>
  )
}
