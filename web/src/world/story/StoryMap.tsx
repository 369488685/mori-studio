import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Flag, GitFork, Link2, Pencil, Play, WandSparkles } from 'lucide-react'
import { Modal } from '../../ui/shared'
import type { Thing } from '../engine'
import { type Story, modes, objective } from './model'
import { connections, sources, connect } from './paths'
import { TinyScene } from './Stage'
import './map.css'

type Props = {
  story: Story
  actors: Thing[]
  current: number
  close: () => void
  record?: (story: Story) => boolean
  edit: (i: number) => void
  play: (i: number) => void
}

export function StoryMap({ story, actors, current, record, close, edit, play }: Props) {
  const { links, reachable, missing, ends } = connections(story)
  const { scenes } = story
  const [at, show] = useState(current)
  const [chosen, choose] = useState<number>()
  const here = scenes[at],
    lost = !reachable.has(here.id)
  const allowed = sources(story, at)
  const from = chosen !== undefined && allowed.some(a => a.i === chosen) ? chosen : allowed.at(-1)?.i
  const stop = (id: string) => scenes.findIndex(s => s.id === id)
  const card = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    card.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [at])
  const levels = scenes.map(() => 0)
  links.forEach((group, i) => {
    if (!reachable.has(scenes[i].id)) return
    for (const e of group) {
      const j = stop(e.to)
      if (j >= 0) levels[j] = Math.max(levels[j], levels[i] + 1)
    }
  })
  const columns = Math.max(...levels) + 1 + (missing ? 1 : 0)
  scenes.forEach((s, i) => {
    if (!reachable.has(s.id)) levels[i] = columns - 1
  })
  const counts = levels.map(l => levels.filter(k => k === l).length)
  const height = Math.max(...counts) * 148
  const width = columns * 198 - 38
  const pos = levels.map((l, i) => ({
    x: 198 * l,
    y: Math.round((height * (levels.slice(0, i).filter(k => k === l).length + 0.5)) / counts[i]),
  }))
  function select(i: number) {
    show(i)
    choose(undefined)
  }
  return (
    <Modal title="故事地图" close={close} cls="story-map-sheet">
      <div className="map-overview">
        <b>
          <GitFork size={17} />
          {scenes.length} 幕
        </b>
        <b>
          <Flag size={16} />
          {ends.length} 个结局场景
        </b>
        {missing ? (
          <button onClick={() => select(scenes.findIndex(s => !reachable.has(s.id)))}>
            {missing} 幕还没连上 <ArrowRight size={15} />
          </button>
        ) : (
          <span>点一幕，看看能走哪条路</span>
        )}
      </div>
      <div className="map-scroll">
        <div style={{ width, height }} className="map-plane">
          <svg className="map-rails" width={width} height={height} aria-hidden>
            {links.flatMap((group, i) =>
              group.map((e, n) => {
                const dest = stop(e.to)
                if (dest < 0 || !reachable.has(scenes[i].id)) return null
                const { x, y } = pos[i],
                  to = pos[dest]
                const path =
                  levels[dest] === levels[i] + 1
                    ? `M${x + 156} ${y} C${x + 198} ${y},${to.x - 42} ${to.y},${to.x} ${to.y}`
                    : `M${x + 156} ${y} Q${x + 182} ${y} ${x + 182} ${y - 22} V21 Q${x + 182} 8 ${x + 196} 8 H${to.x - 30} Q${to.x - 16} 8 ${to.x - 16} 20 V${to.y - 14} Q${to.x - 16} ${to.y} ${to.x} ${to.y}`
                const color = i === at || dest === at ? (e.magic ? '#0f9f90' : '#8864ed') : '#cfc5ee'
                return (
                  <g key={i + '-' + n}>
                    <path
                      d={path}
                      stroke={color}
                      strokeWidth={3}
                      fill="none"
                      strokeDasharray={e.magic ? '5 4' : undefined}
                    />
                    <path d={`M${to.x - 8} ${to.y - 5} l9 5 l-9 5z`} fill={color} />
                  </g>
                )
              }),
            )}
          </svg>
          {scenes.map((s, i) => (
            <button
              key={s.id}
              ref={at === i ? card : undefined}
              style={{ left: pos[i].x, top: pos[i].y }}
              className="map-stop"
              aria-label={'查看第 ' + (i + 1) + ' 幕'}
              aria-pressed={at === i}
              data-lost={!reachable.has(s.id)}
              onClick={() => select(i)}
            >
              <TinyScene scene={s} actors={actors} />
              <strong>
                {i + 1} · {s.title}
              </strong>
              <small>
                {!reachable.has(s.id) ? '未连接' : i === 0 ? '起点' : ends.includes(i) ? '结局' : modes[s.mode]}
              </small>
            </button>
          ))}
        </div>
      </div>
      <section className="map-current">
        <div>
          <strong>
            {at + 1}. {here.title}
          </strong>
          <small>{objective(here, actors)}</small>
        </div>
        <button className="secondary" onClick={() => edit(at)}>
          <Pencil size={15} />
          {record ? '编辑这幕' : '查看这幕'}
        </button>
        <button className="primary" onClick={() => play(at)}>
          <Play size={15} />
          从这里玩
        </button>
      </section>
      {lost && (
        <div className="map-repair">
          <b>从开头还走不到这里</b>
          {record && from !== undefined ? (
            <>
              <select aria-label="选择分支起点" value={from} onChange={e => choose(+e.target.value)}>
                {allowed.map(({ s, i }) => (
                  <option value={i} key={i}>
                    从第 {i + 1} 幕 · {s.title}
                  </option>
                ))}
              </select>
              <button onClick={() => record(connect(story, from, at))}>
                <Link2 size={15} />
                连一条路
              </button>
            </>
          ) : (
            <p>可以回去修改前一幕的分支或传送门。</p>
          )}
        </div>
      )}
      <div className="map-exits">
        {links[at].map((link, j) => {
          const dest = stop(link.to)
          return (
            <button key={j} disabled={dest < 0} onClick={() => select(dest)}>
              {link.magic ? <WandSparkles size={15} /> : dest < 0 ? <Flag size={15} /> : <GitFork size={15} />}
              <span>{link.label}</span>
              {dest >= 0 && (
                <>
                  <ArrowRight size={14} />第 {dest + 1} 幕
                </>
              )}
            </button>
          )
        })}
      </div>
    </Modal>
  )
}
