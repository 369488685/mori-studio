import { memo, useRef, useState, useMemo, type ReactNode, type PointerEvent as Ptr } from 'react'
import { art, type Pictures } from '../Stage'
import type { Thing } from '../engine'
import { places, pointAt, sourceName, type Scene, type Point, type Piece, type Source } from './model'
import { anchor, castPose, type Director } from './director'
import { planet } from './landscape'
import './stage.css'

export function picture(key: Source, actors: Thing[], pics?: Pictures) {
  if (key.startsWith('@')) return actors.find(t => t.id === key.slice(1))?.image || art('momo', pics)
  return art(key, pics)
}
type StageProps = { scene: Scene; actors: Thing[]; pictures?: Pictures }
export const Backdrop = memo(function Backdrop({
  scene,
  pictures,
  still = false,
}: {
  scene: Scene
  pictures?: Pictures
  still?: boolean
}) {
  const s = scene
  const sky = s.weather
  const part =
    sky === 'rain' ? 32 : sky === 'spark' || sky === 'snow' || sky === 'night' ? 23 : sky === 'bubble' ? 17 : 0
  return (
    <div
      className={'story-set set-' + s.place + ' sky-' + sky + (still ? ' set-still' : '')}
      aria-hidden
      style={s.place === 'paper' ? { background: s.paper } : undefined}
    >
      {s.place !== 'paper' && (
        <img
          src={s.place === 'dream' ? planet(s.terrain ?? s.seed, s.biome) : art('set-' + s.place, pictures)}
          alt=""
          draggable={false}
        />
      )}
      {s.painting && <img src={s.painting} alt="" draggable={false} />}
      <div className="set-light" />
      {!still &&
        Array.from({ length: part }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 17 + (s.seed % 13)) % 99) + '%',
              top: sky === 'rain' || sky === 'snow' ? '-5%' : ((i * 43 + 18) % 94) + '%',
              animationDelay: -(i * 0.624) + 's',
              animationDuration:
                (sky === 'rain' ? 0.68 : sky === 'snow' ? 4 : sky === 'bubble' ? 6 : 3) +
                ((i * 7) % 5) * 0.21 +
                's',
            }}
          />
        ))}
    </div>
  )
})
export function TinyScene({ scene, actors, pictures }: StageProps) {
  return (
    <span className="tiny-scene">
      <Backdrop scene={scene} pictures={pictures} still />
      <img
        draggable={false}
        className="tiny-hero"
        alt=""
        src={picture(('@' + scene.hero) as Source, actors, pictures)}
      />
    </span>
  )
}
type Editing = {
  selected?: string
  select: (id: string) => void
  move: (id: string, point: Point) => void
  place?: (pt: Point) => void
  beat?: number
}
function usePosition(edit?: Editing) {
  const surface = useRef<HTMLDivElement>(null)
  const moving = useRef<{
    id: string
    x: number
    y: number
    offsetX: number
    offsetY: number
    pt?: Point
  } | null>(null)
  const [ghost, show] = useState<(Point & { id: string }) | undefined>()
  function drag(id: string, p: Point) {
    if (!edit) return {}
    const locate = (ev: Ptr) => pointAt(surface.current!, ev.clientX, ev.clientY)
    return {
      onPointerDown(ev: Ptr<HTMLButtonElement>) {
        ev.stopPropagation()
        if (!ev.isPrimary) return
        ev.currentTarget.setPointerCapture(ev.pointerId)
        const start = locate(ev)
        moving.current = { id, ...start, offsetX: p.x - start.x, offsetY: p.y - start.y }
      },
      onPointerMove(ev: Ptr<HTMLButtonElement>) {
        const drag = moving.current
        if (!drag || drag.id !== id || !ev.isPrimary) return
        const now = locate(ev)
        if (Math.hypot(now.x - drag.x, now.y - drag.y) < 0.75 && !drag.pt) return
        drag.pt = {
          x: Math.max(5, Math.min(95, Math.round((now.x + drag.offsetX) * 10) / 10)),
          y: Math.max(10, Math.min(90, Math.round((now.y + drag.offsetY) * 10) / 10)),
        }
        show({ id, ...drag.pt })
      },
      onPointerUp(ev: Ptr<HTMLButtonElement>) {
        if (!ev.isPrimary) return
        const drag = moving.current
        if (drag?.id === id && drag.pt) edit.move(id, drag.pt)
        moving.current = null
        show(undefined)
      },
      onPointerCancel() {
        moving.current = null
        show(undefined)
      },
      onClick(ev: React.MouseEvent<HTMLButtonElement>) {
        ev.stopPropagation()
        edit.select(id)
      },
      onKeyDown(ev: React.KeyboardEvent<HTMLButtonElement>) {
        if (!ev.key.startsWith('Arrow')) return
        ev.preventDefault()
        edit.move(id, {
          x: Math.max(5, Math.min(95, p.x + (ev.key === 'ArrowLeft' ? -2 : ev.key === 'ArrowRight' ? 2 : 0))),
          y: Math.max(10, Math.min(90, p.y + (ev.key === 'ArrowUp' ? -3 : ev.key === 'ArrowDown' ? 3 : 0))),
        })
      },
    }
  }
  return { surface, ghost, drag }
}
export function CanvasStage({
  scene: s,
  actors,
  pictures,
  edit,
  director: sim,
  paused = false,
  children,
}: StageProps & { edit?: Editing; director?: Director; paused?: boolean; children?: ReactNode }) {
  const { surface, ghost, drag } = usePosition(edit)
  const ending = sim?.ending
  const frame = ending?.hero || (sim && s.mode === 'movie' ? castPose(s, '', sim.time) : sim?.frame)
  const active = sim && s.mode === 'movie' ? s.steps[sim.frame.index].actor : null
  const weather = (ending && s.finale?.sky) || sim?.sky || s.weather
  const place = (ending && s.finale?.place) || s.place
  const background = useMemo(
    () =>
      weather === s.weather && place === s.place
        ? s
        : { ...s, place, weather, painting: place === s.place ? s.painting : '' },
    [weather, place, s],
  )
  const speech = sim && sim.spokenUntil > sim.time ? sim.speech : s.mode !== 'movie' ? frame?.line : ''
  const me = actors.find(a => a.id === s.hero) || actors[0]
  const path = edit && edit.beat !== undefined && s.mode === 'movie'
  const bodies = sim ? sim.bodies : s.objects
  const live = sim && !paused && sim.status === 'playing' && s.mode !== 'movie'
  function aim(e: Ptr<HTMLDivElement>) {
    if (live && e.isPrimary) sim.aimAt(pointAt(e.currentTarget, e.clientX, e.clientY))
  }
  const at = (e: Point, id: string) => (ghost?.id === id ? ghost : e)
  const moving = (sim && Math.hypot(sim.input.x, sim.input.y) > 0) || sim?.aim
  const hero = at(frame || s.start, 'hero')
  const actorSize = sim ? (s.mode === 'movie' ? 15 : 12) * sim.scale : 15
  const last = sim?.log[0],
    age = sim && last ? sim.time - last.at : 20
  const burst = !ending && age < 0.9 && last?.kind === 'prize'
  const label = edit ? '编辑舞台 · ' + places[s.place] : '故事舞台 · ' + places[place]
  function sprite(
    key: string,
    role: string,
    name: string,
    p: Point,
    width: number,
    img: string,
    content?: ReactNode,
  ) {
    const size = role === 'hero' ? actorSize : width
    const pos = at(p, key)
    const style = {
      top: pos.y + '%',
      left: pos.x + '%',
      width: size + '%',
      zIndex:
        edit?.selected === key ? 170 : role === 'hero' ? 130 : role === 'decoration' ? 4 : 10 + Math.round(p.y),
    }
    const cls =
      'scene-piece piece-' +
      role +
      (active === key && !ending ? ' in-spotlight' : '') +
      (key === s.meet && !ending ? ' meet-target' : '') +
      (edit?.selected === key ? ' piece-active' : '')
    const body = (
      <>
        <img src={img} alt="" draggable={false} />
        {content}
        {s.meet === key && !ending && <b className="meet-tag">{edit ? name : '来找我'}</b>}
      </>
    )
    const tap =
      live &&
      s.mode === 'explore' &&
      role !== 'hero' &&
      s.magic?.some(m => m.enabled && m.when === 'tap' && (!m.object || m.object === key))
    if (tap)
      return (
        <button
          key={key}
          className={cls + ' interactive-piece'}
          style={style}
          aria-label={'点一下' + name}
          onPointerDown={e => e.stopPropagation()}
          onClick={() => {
            sim?.tap(key)
            if (key === s.meet) sim?.aimAt(p)
          }}
        >
          {body}
          <b className="touch-badge">✦</b>
        </button>
      )
    return edit ? (
      <button type="button" key={key} className={cls} style={style} aria-label={name} {...drag(key, p)}>
        {body}
      </button>
    ) : (
      <span key={key} className={cls} style={style} aria-label={name}>
        {body}
      </span>
    )
  }
  function renderItem(o: Piece) {
    if (ending && o.id !== s.finale?.friend && (o.role === 'prize' || o.role === 'danger')) return null
    const role = s.mode === 'movie' ? 'decoration' : o.role
    if (ending?.friend && s.finale?.friend === o.id) {
      const f = ending.friend
      return (
        <div
          className="support-cast ending-friend"
          key={o.id}
          style={{ '--rotation': f.angle + 'deg' } as React.CSSProperties}
        >
          {sprite(
            o.id,
            'friend',
            sourceName(o.source, actors),
            f,
            o.size,
            picture(o.source, actors, pictures),
            f.pose === 'sleep' ? <b className="sleep-pop">Z z z</b> : undefined,
          )}
        </div>
      )
    }
    if (sim && s.mode === 'movie' && s.steps.some(b => b.actor === o.id)) {
      const pos = castPose(s, o.id, sim.time)
      return (
        <div
          key={o.id}
          className="support-cast"
          style={{ '--rotation': pos.angle + 'deg' } as React.CSSProperties}
        >
          {sprite(
            o.id,
            role,
            sourceName(o.source, actors),
            pos,
            o.size,
            picture(o.source, actors, pictures),
            pos.pose === 'sleep' ? <b className="sleep-pop">Z z z</b> : undefined,
          )}
        </div>
      )
    }
    return sprite(
      o.id,
      role,
      sourceName(o.source, actors),
      o,
      o.size,
      picture(o.source, actors, pictures),
      o.role === 'friend' && o.line && (!sim || s.mode === 'movie' || s.mode === 'explore') ? (
        <b className="scene-pop">{o.line}</b>
      ) : undefined,
    )
  }
  const beat = path ? s.steps[edit.beat!] : undefined
  const actor = s.objects.find(o => o.id === beat?.actor)
  return (
    <div
      className={
        'canvas-stage' +
        (edit ? ' stage-design' : '') +
        (live ? ' stage-live' : '') +
        (paused ? ' stage-paused' : '')
      }
      aria-label={label}
      ref={surface}
      data-ending={ending ? s.finale?.action : undefined}
      data-hero-x={hero.x.toFixed(2)}
      data-hero-y={hero.y.toFixed(2)}
      onPointerDown={e => {
        if (live) {
          e.currentTarget.setPointerCapture(e.pointerId)
          aim(e)
        }
      }}
      onPointerMove={e => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) aim(e)
      }}
      onClick={e => {
        if (edit) {
          if (edit.place) edit.place(pointAt(e.currentTarget, e.clientX, e.clientY))
          else edit.select('')
        }
      }}
    >
      <Backdrop scene={background} pictures={pictures} />
      {ending?.house && (
        <img
          src={art('hut', pictures)}
          className="finale-hut"
          alt="回家的小木屋"
          style={{
            left: ending.house.x + '%',
            top: ending.house.y + '%',
            opacity: ending.house.fade,
            scale: 0.72 + 0.28 * ending.house.fade,
          }}
        />
      )}
      {bodies.map(renderItem)}
      {ending?.linked && ending.friend && (
        <svg className="joining-hands" aria-label="手拉手" viewBox="0 0 160 90">
          <path
            d={
              'M ' +
              hero.x * 1.6 +
              ' ' +
              (hero.y + 3) * 0.9 +
              ' Q ' +
              (hero.x + ending.friend.x) * 0.8 +
              ' ' +
              (hero.y + 10) * 0.9 +
              ' ' +
              ending.friend.x * 1.6 +
              ' ' +
              (ending.friend.y + 3) * 0.9
            }
            stroke="#ffdb91"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <circle
            cx={(hero.x + ending.friend.x) * 0.8}
            cy={(hero.y + ending.friend.y + 12) * 0.45}
            r="1.7"
            fill="#fff3c7"
          />
        </svg>
      )}
      {ending?.hearts &&
        ending.friend &&
        [0, 1, 2].map(i => (
          <img
            key={i}
            className="duet-heart"
            alt=""
            src={art('heart', pictures)}
            style={{
              left: (hero.x + ending.friend!.x) / 2 + (i - 1) * 5 + '%',
              top:
                Math.max(
                  6,
                  (hero.y + ending.friend!.y) / 2 -
                    19 -
                    (i === 1 ? 6 : 0) +
                    Math.sin(ending.p * 17 + i * 2) * 2,
                ) + '%',
              width: (i === 1 ? 5 : 3.2) + '%',
              rotate: (i - 1) * 21 + 'deg',
            }}
          />
        ))}

      {path && (
        <svg viewBox="0 0 160 90" className="scene-path" aria-hidden>
          {s.steps.map((b, i) => (
            <polyline
              key={i}
              points={[anchor(s, i), ...(b.path || []), b].map(p => [p.x * 1.6, p.y * 0.9].join(',')).join(' ')}
              stroke={b.actor ? '#ffe877' : '#ffffff'}
              opacity={b === beat ? 1 : 0.65}
              strokeDasharray="1.2 1.3"
              strokeWidth=".6"
              fill="none"
            />
          ))}
          {s.steps.map((p, i) => (
            <g key={i}>
              <circle r="2.2" fill="#7448f1" cx={p.x * 1.6} cy={p.y * 0.9} />
              <text x={p.x * 1.6} y={p.y * 0.9 + 0.8} fontSize={2.6} textAnchor="middle" fill="white">
                {i + 1}
              </text>
            </g>
          ))}
        </svg>
      )}
      {beat &&
        sprite(
          'beat',
          'mark',
          '动作终点',
          beat,
          9,
          picture(actor?.source || (('@' + s.hero) as Source), actors, pictures),
          <b>终点</b>,
        )}
      {((ending && s.finale?.rainbow) ||
        (burst && s.effect === 'rainbow') ||
        (sim && sim.rainbow > sim.time)) && <span className="scene-rainbow" />}
      <div
        className={
          'scene-actor' +
          (moving ? ' running' : '') +
          (sim?.invincible && last?.kind === 'danger' ? ' invincible' : '')
        }
        style={
          { '--angle': (frame?.angle || 0) + 'deg', '--lean': 1 + (frame?.lean || 0) } as React.CSSProperties
        }
      >
        {sprite(
          'hero',
          'hero',
          '主角 ' + me.name,
          hero,
          actorSize,
          me.image || art('momo', pictures),
          <>
            {!ending && sim && sim.protection > sim.time && <span className="protection" />}
            {frame?.pose === 'sleep' && <b className="sleep-pop">Z z z</b>}
            {edit && <b className="hero-tag">{me.name}</b>}
          </>,
        )}
      </div>
      {!ending && speech && (
        <span
          className="scene-say"
          style={{ top: Math.max(2, hero.y - 24) + '%', left: boundPct(hero.x, 15) + '%' }}
        >
          {speech}
        </span>
      )}
      {burst &&
        Array.from({ length: 9 }, (_, i) => (
          <img
            className="pick-particle"
            key={last.at + '-' + i}
            alt=""
            src={art(s.effect === 'hearts' ? 'heart' : 'star', pictures)}
            style={{
              left: last.x + Math.cos(i * 2.4) * age * 17 + '%',
              top: last.y + Math.sin(i * 2.4) * age * 18 - 12 * age + '%',
              opacity: 1 - age / 0.9,
              transform: 'rotate(' + age * 185 + 'deg)',
            }}
          />
        ))}
      {children}
    </div>
  )
}
function boundPct(n: number, limit: number) {
  return Math.min(100 - limit, Math.max(limit, n))
}
