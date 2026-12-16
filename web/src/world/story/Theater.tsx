import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Backpack,
  ChevronsRight,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react'
import type { Pictures } from '../Stage'
import type { Thing } from '../engine'
import { previewBag } from './paths'
import { Director } from './director'
import { modes, routes, objective, sourceName, finaleName, type Story } from './model'
import { CanvasStage } from './Stage'
import './theater.css'

type Props = {
  story: Story
  actors: Thing[]
  title: string
  pictures?: Pictures
  index?: number
  edit?: (index: number) => void
  embedded?: boolean
  previewEnding?: boolean
}
const keyDirection: Record<string, string> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
}
export function Theater({ story, actors, title, pictures, index = 0, edit, embedded, previewEnding }: Props) {
  const [pos, pick] = useState(index)
  const [sim, set] = useState(() => {
    const performance = new Director(story.scenes[index], edit ? previewBag(story, index) : [])
    if (previewEnding) performance.previewEnding()
    return performance
  })
  const [state, change] = useState<'ready' | 'playing' | 'paused' | 'end'>(previewEnding ? 'playing' : 'ready')
  const [sound, audible] = useState(false)
  const [log, history] = useState<string[]>([])
  const [, paint] = useState(0)
  const audio = useRef<AudioContext | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const s = sim.s
  const movie = s.mode === 'movie'
  const speaker = movie ? s.objects.find(o => o.id === s.steps[sim.frame.index].actor) : undefined
  const explore = s.mode === 'explore'
  const meeting = explore && !!s.meet
  const ending = sim.status === 'ending'
  const confirmGoal = explore && !!s.goal?.trim()
  const dest = story.scenes.find(t => t.id === sim.passage)
  const options = previewEnding
    ? []
    : sim.passage
      ? dest
        ? [{ label: '穿过传送门 · ' + dest.title, to: dest.id }]
        : []
      : routes(story, pos)
  const playing = state === 'playing' && sim.running
  function go(i: number, run = false, bag: readonly string[] = []) {
    pick(i)
    const next = new Director(story.scenes[i], bag)
    if (previewEnding) next.previewEnding()
    set(next)
    change(run || previewEnding ? 'playing' : 'ready')
    root.current?.focus({ preventScroll: true })
  }
  function tone(f: number) {
    const c = audio.current
    if (!c) return
    if (c.state === 'suspended') c.resume().catch(() => {})
    const osc = c.createOscillator(),
      gain = c.createGain()
    osc.frequency.value = f
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.001, c.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.067, c.currentTime + 0.016)
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.27)
    osc.connect(gain)
    gain.connect(c.destination)
    osc.start()
    osc.stop(c.currentTime + 0.29)
  }
  function start() {
    change('playing')
    root.current?.focus({ preventScroll: true })
    if (sound) tone(522)
  }
  function rewind() {
    history([])
    go(0)
  }
  useEffect(() => {
    const el = root.current
    el?.focus({ preventScroll: true })
    return () => {
      audio.current?.close()
    }
  }, [])
  useEffect(() => {
    if (!playing) return
    const pressed = new Set<string>()
    const reset = () => {
      pressed.clear()
      sim.input = { x: 0, y: 0 }
    }
    const pause = () => {
      reset()
      if (sim.running) change('paused')
    }
    const visibility = () => {
      if (document.hidden) pause()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        pause()
        return
      }
      if (e.altKey || e.ctrlKey || e.metaKey || movie || sim.status === 'ending') return
      const k = keyDirection[e.key]
      if (!k) return
      e.preventDefault()
      if (e.type === 'keydown') pressed.add(k)
      else pressed.delete(k)
      sim.input = {
        x: Number(pressed.has('right')) - Number(pressed.has('left')),
        y: s.mode === 'catch' ? 0 : Number(pressed.has('down')) - Number(pressed.has('up')),
      }
    }
    let stamp = performance.now(),
      id = 0
    function draw(now: number) {
      const dt = (now - stamp) / 1000
      if (dt >= 1 / 40) {
        const hits = sim.log
        stamp = now
        sim.tick(Math.min(dt, 0.1))
        if (sound && hits !== sim.log) tone(sim.log[0].kind === 'danger' ? 214 : 550 + sim.score * 36)
        paint(v => v + 1)
        if (!sim.running) {
          if (sound) tone(sim.status === 'won' ? 1032 : 170)
          return
        }
      }
      id = requestAnimationFrame(draw)
    }
    id = requestAnimationFrame(draw)
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      reset()
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', key)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [sim, playing, sound, movie, s.mode])
  const success = sim.status === 'won'
  const over = state === 'end' || (success && !options.length)
  const time = movie || s.mode === 'dodge'
  const hint =
    confirmGoal && sim.unlocked
      ? '已经拿到「' + s.goal!.trim() + '」，可以继续探索或出发'
      : objective(s, actors)
  const controls = movie
    ? '会按台词和动作自动播放'
    : meeting
      ? '点伙伴，让主角走过去，也可以按方向键移动'
      : explore
        ? '点发光的道具，点空地让主角移动'
        : s.mode === 'catch'
          ? '在舞台上左右滑动，或按左右方向键'
          : '点击目标、拖动，或按方向键移动'
  return (
    <div className={'story-theater' + (embedded ? ' embedded-theater' : '')} ref={root} tabIndex={-1}>
      <div className="screen-tools">
        {edit && (
          <button onClick={() => edit(pos)}>
            <ArrowLeft size={17} />
            回去创作
          </button>
        )}
        <b>{title}</b>
        <i />
        {window.AudioContext && (
          <button
            onClick={() => {
              if (!sound) {
                audio.current ??= new AudioContext()
                tone(632)
              }
              audible(!sound)
            }}
            aria-label={sound ? '关闭声音' : '开启声音'}
          >
            {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </button>
        )}
        <button onClick={rewind} aria-label="从头再来">
          <RotateCcw size={17} />
          <span>从头再来</span>
        </button>
        {sim.running && state !== 'ready' && (
          <button
            onClick={() => (playing ? change('paused') : start())}
            aria-label={playing ? '暂停' : '继续播放'}
          >
            {playing ? <Pause size={16} /> : <Play size={16} />}
            <span>{playing ? '暂停' : '继续'}</span>
          </button>
        )}
      </div>
      <div className="show-frame">
        <div className="scene-info">
          <strong>
            <small>第 {pos + 1} 幕</small>
            {s.title}
          </strong>
          <div>
            {sim.slowUntil > sim.time && <span>慢动作</span>}
            {!movie && s.objects.some(o => o.role === 'danger') && (
              <span className="lives">
                <Heart size={17} fill="currentColor" />
                {sim.hp}
              </span>
            )}
            {meeting ? (
              <span className="goal-stat">
                <Heart size={17} fill="#f67599" color="#f67599" />
                {sim.unlocked ? '相遇啦' : '找伙伴'}
              </span>
            ) : explore ? (
              <span className="goal-stat" aria-label="背包数量">
                <Backpack size={17} /> {sim.bag.size}
              </span>
            ) : (
              <span className="goal-stat" aria-label={time ? '剩余时间' : '已获得'}>
                {time ? (
                  sim.seconds + ' 秒'
                ) : (
                  <>
                    <Star size={18} fill="#ffb72b" color="#ffb72b" />
                    {sim.score} / {s.target}
                  </>
                )}
              </span>
            )}
          </div>
        </div>
        <CanvasStage scene={s} actors={actors} pictures={pictures} director={sim} paused={!playing} />
        {(explore && !meeting) || sim.bag.size > 0 ? (
          <div className="story-bag" aria-label="我的背包">
            <Backpack size={16} />
            我的背包
            {edit && pos === index && index > 0 && sim.initialBag.length > 0 && !log.length && (
              <small>单幕试玩，已借到前面的宝贝</small>
            )}
            {sim.bag.size === 0 ? (
              <small>还空着呢</small>
            ) : (
              [...sim.bag].map(token => <span key={token}>{token}</span>)
            )}
          </div>
        ) : (
          <div className="scene-progress">
            <i
              style={{
                width:
                  100 *
                    (sim.ending?.p ??
                      (meeting
                        ? sim.unlocked
                          ? 1
                          : 0
                        : time
                          ? sim.time / sim.length
                          : sim.score / s.target)) +
                  '%',
              }}
            />
          </div>
        )}
        <div className="screen-below" aria-live="polite">
          {playing && ending ? (
            <>
              <div>
                <strong>{s.finish || finaleName(s, actors)}</strong>
                <small>{finaleName(s, actors)}</small>
              </div>
              <button
                onClick={() => {
                  sim.skipEnding()
                  paint(x => x + 1)
                }}
              >
                跳过结尾
                <ChevronsRight size={18} />
              </button>
            </>
          ) : playing ? (
            <>
              <strong>
                {speaker && <span className="speaker-label">{sourceName(speaker.source, actors)}</span>}
                {movie ? sim.frame.line || s.intro : hint}
              </strong>
              {!movie && <small>{controls}</small>}
              {explore && !meeting && (
                <button
                  className="screen-go"
                  disabled={!sim.unlocked}
                  onClick={() => {
                    sim.finishExploring()
                    paint(x => x + 1)
                  }}
                >
                  {confirmGoal ? (sim.unlocked ? '完成任务' : '还缺一件宝贝') : '探索完了'}
                  <ArrowRight size={17} />
                </button>
              )}
              {movie && (
                <button
                  onClick={() => {
                    sim.tick(sim.length - sim.time + 0.0001)
                    paint(x => x + 1)
                  }}
                >
                  跳到幕尾
                  <ChevronsRight size={18} />
                </button>
              )}
            </>
          ) : state === 'ready' ? (
            <>
              <div>
                <strong>{s.intro || hint}</strong>
                <small>
                  {s.intro ? hint + ' · ' : ''}
                  {controls}
                </small>
              </div>
              <button className="screen-go" onClick={start}>
                <Play size={16} fill="currentColor" />
                {movie ? '播放动画' : meeting ? '出发找伙伴' : explore ? '开始探索' : '开始游戏'}
              </button>
            </>
          ) : state === 'paused' ? (
            <>
              <div>
                <strong>暂停一下</strong>
                <small>{controls}</small>
              </div>
              <button className="screen-go" onClick={start}>
                继续
                <Play size={16} />
              </button>
            </>
          ) : !success ? (
            <>
              <div>
                <strong>再来一次就更熟练啦！</strong>
                <small>
                  {s.mode === 'dodge'
                    ? '坚持了 ' + Math.floor(sim.time) + ' 秒'
                    : '已经收到了 ' + sim.score + ' 个宝物'}
                  ，试着绕开红圈。
                </small>
              </div>
              <button className="screen-go" onClick={() => go(pos, true, sim.initialBag)}>
                <RotateCcw size={17} />
                再试一次
              </button>
            </>
          ) : (
            <>
              <div className="won-text">
                <strong>
                  <Sparkles size={17} /> {s.finish || '你做到了！'}
                </strong>
                <small>
                  {over
                    ? '故事结束 · ' + [...log, s.title].join(' → ')
                    : options.length > 1
                      ? '接下来由你决定'
                      : '这一幕完成啦'}
                </small>
              </div>
              <div className="route-choices">
                {over ? (
                  <button onClick={rewind} className="screen-go">
                    <RotateCcw size={16} />
                    再玩一次
                  </button>
                ) : (
                  options.map((o, i) => (
                    <button
                      key={i}
                      className="screen-go"
                      onClick={() => {
                        const dest = story.scenes.findIndex(t => t.id === o.to)
                        if (dest < 0) {
                          change('end')
                          return
                        }
                        history([...log, s.title])
                        go(dest, false, [...sim.bag])
                      }}
                    >
                      {o.label}
                      <ArrowRight size={17} />
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </div>
        {!!sim.activated.length && edit && (
          <div className="fired-rules">
            刚刚触发 ·{' '}
            {sim.activated
              .slice(0, 3)
              .map(
                e =>
                  '法则 ' +
                  (1 + (s.magic || []).findIndex(m => m.id === e.id)) +
                  ' (' +
                  e.at.toFixed(1) +
                  ' 秒)',
              )
              .join(' · ')}
          </div>
        )}
        <div className="show-track" aria-label="故事进度">
          {story.scenes.map((scene, i) => (
            <span key={scene.id} aria-current={i === pos ? 'step' : undefined}>
              {i + 1} · {modes[scene.mode]}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
