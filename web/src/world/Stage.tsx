import { useEffect, useRef, useState } from 'react'
import { Simulator, type Thing, type FX, onLand, isActor } from './engine'
export type Pictures = Record<string, string>
export function art(id: string, pics?: Pictures) {
  return pics?.[id] || './art/' + id + '.webp'
}
function Effect({ fx, sim, pics, eat }: { fx: FX; sim: Simulator; pics?: Pictures; eat: (f: FX) => void }) {
  const { t, type, x, y } = fx
  if (t < 0) return null
  const plant = ['flowers', 'mushroom', 'carrot'].includes(type)
  const tiny = type === 'snow' || type === 'drop'
  const q = Math.min(1, t / (fx.auto ? 0.425 : 0.57))
  const pos = plant ? y : type === 'heart' ? y - t * 35 : (type === 'drop' ? t : q * q) * (y + 2) - 2
  const dx = plant || fx.auto || type === 'drop' ? 0 : Math.sin(t * 7 + fx.id) * 2.5
  const bite = fx.auto && plant ? Math.max(0, Math.min(1, (sim.clock - fx.start - 0.4) / 0.6)) : 0
  const height = pos - (plant ? 3 : 0) + Math.sin(q * Math.PI) * -2
  const style = {
    left: x + dx + Math.sin(bite * Math.PI) * 6 + '%',
    top: height - 5 * bite + '%',
    opacity: Math.min(1, Math.max(0, (1 - t) * 4)),
    zIndex: fx.auto ? 97 : Math.round(y + 3),
    transform:
      'translate(-50%, -50%) rotate(' +
      (plant ? 0 : type === 'drop' ? 12 : (q - 1) * 180 + fx.id * 52) +
      'deg) scale(' +
      (plant ? Math.min(1, (sim.clock - fx.start) * 4) : 1) +
      ')',
  }
  if (tiny || type === 'heart')
    return (
      <i aria-hidden className={'weather fx-' + type} style={style}>
        {type === 'heart' ? '♥' : ''}
      </i>
    )
  const labels = { candy: '糖果', mushroom: '蘑菇', carrot: '胡萝卜', star: '星星', flowers: '花束' }
  const image = <img src={art(type, pics)} alt="" draggable="false" />
  if (type === 'flowers')
    return (
      <div className="weather flower-fx" style={style}>
        {image}
      </div>
    )
  return (
    <button
      aria-label={'捡起' + labels[type as keyof typeof labels]}
      className={'weather pick-up ' + type}
      style={style}
      onClick={e => {
        e.stopPropagation()
        eat(fx)
      }}
    >
      {image}
    </button>
  )
}
export function Scenery({ theme, pics }: { theme: string; pics?: Pictures }) {
  return (
    <div aria-hidden className={'sky-layer theme-' + theme}>
      <div className="sky-noise" />
      <div className="orbital-sun" />
      {Array.from({ length: 7 }, (_, i) => (
        <img src={art('puff', pics)} className={'bg-puff p' + i} alt="" key={i} />
      ))}
      {Array.from({ length: 28 }, (_, i) => (
        <i
          key={i}
          style={{ left: ((i * 59) % 99) + '%', top: ((i * 97) % 83) + '%', animationDelay: -i * 0.534 + 's' }}
        />
      ))}
    </div>
  )
}
type StageProps = {
  sim: Simulator
  selected: string
  speed: number
  choose: (id: string) => void
  clickLand?: (x: number, y: number) => void
  move?: (id: string, x: number, y: number) => void
  tool?: boolean
  pics?: Pictures
  refresh?: () => void
  ding?: (n: number) => void
}
export function Stage({
  sim,
  selected,
  speed,
  choose,
  clickLand,
  move,
  tool,
  pics,
  refresh,
  ding,
}: StageProps) {
  const [, paint] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const dragging = useRef<{ id: string; x: number; y: number; started: boolean } | null>(null)
  const [preview, setPreview] = useState<{ id: string; x: number; y: number } | null>(null)
  const moving = useRef(false)
  const [reduced, reduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const changed = () => reduce(media.matches)
    media.addEventListener('change', changed)
    return () => media.removeEventListener('change', changed)
  }, [])
  const view = useRef(refresh)
  view.current = refresh
  useEffect(() => {
    if (!speed) return
    let frame = 0,
      last = performance.now(),
      lastLog = sim.log,
      lastTheme = sim.theme,
      lastWarn = sim.warn
    function loop(now: number) {
      const delta = now - last
      if (delta >= 32 && speed > 0) {
        last = now
        // Clock and timers keep running. Idle islands need no React animation frames.
        const wasActive =
          sim.effects.length > 0 ||
          sim.clock - sim.rainbow < 7 ||
          Object.values(sim.actors).some(
            a => sim.clock - a.flight < 3.6 || sim.clock - a.home < 2.8 || sim.clock - a.leap < 0.65,
          )
        sim.tick(Math.min(delta / 1000, 0.13) * speed)
        if (wasActive || sim.effects.length || sim.log !== lastLog) paint(n => n + 1)
        if (lastLog !== sim.log || lastTheme !== sim.theme || lastWarn !== sim.warn) {
          lastLog = sim.log
          lastTheme = sim.theme
          lastWarn = sim.warn
          view.current?.()
        }
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [sim, speed])
  const place = (ev: { clientX: number; clientY: number }) => {
    const r = box.current!.getBoundingClientRect()
    return {
      x: Math.round((1000 * (ev.clientX - r.left)) / r.width) / 10,
      y: Math.round((1000 * (ev.clientY - r.top)) / r.height) / 10,
    }
  }
  function creature(t: Thing) {
    const actor = isActor(t)
    const a = sim.actors[t.id]
    const elapsed = a ? sim.clock - a.home : 5
    const flight = a ? sim.clock - a.flight : 9,
      leap = a ? sim.clock - a.leap : 5
    const air = flight >= 0 && flight < 3.6 ? Math.sin((Math.PI * flight) / 3.6) ** 0.8 : 0
    const jump = leap >= 0 && leap < 0.65 ? 4 * (leap / 0.65) * (1 - leap / 0.65) : 0
    const path = elapsed < 2.8 ? Math.min(1, Math.min(elapsed, 2.8 - elapsed) / 0.9) : 0
    const d = preview?.id === t.id ? preview : t
    const x = d.x + (41.5 - d.x) * path + (air ? air * 14 : 0)
    const y =
      d.y + (54.6 - d.y) * path - 25 * air - jump * 11 - (path ? Math.abs(Math.sin(elapsed * 13)) * 2 : 0)
    const lift = actor && !a.rest && !reduced && (air || jump) ? 0.42 * Math.sin(sim.clock * 3 + t.x) : 0
    const icon = t.image || art(t.kind, pics)
    const size = actor ? a.size : 1
    const isSelected = selected === t.id
    return (
      <button
        className={
          'placed ' +
          t.kind +
          (isSelected ? ' chosen' : '') +
          (actor ? ' friend' : '') +
          (actor && !a.rest && !air && !jump && !reduced ? ' breathe' : '')
        }
        key={t.id}
        title={t.name}
        aria-label={t.name}
        data-size={actor ? a.size : 1}
        style={{
          left: x + '%',
          top: y + '%',
          zIndex: Math.round(d.y) + (preview?.id === t.id ? 32 : 0),
          width: actor ? 16.8 * size + '%' : undefined,
        }}
        onClick={e => {
          e.stopPropagation()
          if (moving.current) {
            moving.current = false
            return
          }
          if (actor) {
            choose(t.id)
            sim.trigger('tap', t.id)
            ding?.(587)
            view.current?.()
          } else choose(t.id)
          paint(k => k + 1)
        }}
        onPointerDown={e => {
          moving.current = false
          if (!move) return
          e.currentTarget.setPointerCapture(e.pointerId)
          dragging.current = { id: t.id, ...place(e), started: false }
        }}
        onPointerMove={e => {
          const g = dragging.current
          if (!g || !move || g.id !== t.id) return
          const pt = place(e)
          if (Math.abs(pt.x - g.x) + Math.abs(pt.y - g.y) > 1.4) g.started = true
          if (g.started) {
            const x = pt.x - g.x + t.x,
              y = pt.y - g.y + t.y
            if (onLand(x, y)) setPreview({ x, y, id: t.id })
          }
        }}
        onPointerUp={() => {
          if (preview && move && dragging.current?.started) {
            moving.current = true
            move(t.id, preview.x, preview.y)
          }
          setPreview(null)
          dragging.current = null
        }}
        onPointerCancel={() => {
          setPreview(null)
          dragging.current = null
        }}
      >
        <span className="placed-shadow" style={{ opacity: air || jump ? 0.12 : 0.29 }} />
        {isSelected && actor && sim.world.things.filter(isActor).length > 1 && (
          <span className="pet-name">{t.name}</span>
        )}
        {air > 0 && (
          <div className="fairy-wings">
            <i />
            <i />
          </div>
        )}
        {actor && a.rest && <b className="doze">z z Z</b>}
        {t.kind === 'pond' || t.kind === 'rock' ? (
          <i className={'geo-' + t.kind} />
        ) : (
          <img
            draggable={false}
            src={icon}
            alt=""
            style={{
              transform: 'translateY(' + -lift * 1.6 + '%) rotate(' + (actor && a.rest ? -19 : 0) + 'deg)',
              opacity: path === 1 && a?.won ? 0.1 : 1,
            }}
          />
        )}
      </button>
    )
  }
  return (
    <div
      className={'island-canvas ' + (tool ? 'placing' : '') + (speed === 0 ? ' paused' : '')}
      ref={box}
      onClick={e => {
        const { x, y } = place(e)
        clickLand?.(x, y)
      }}
    >
      {sim.clock - sim.rainbow < 7 && <div className="rainbow-arch" aria-label="彩虹" />}
      <img
        className="landmass"
        alt="一座有小木屋、森林、瀑布和木桥的立体小岛"
        src={art('island', pics)}
        draggable={false}
      />
      <div className="kiln">
        {[0, 1, 2].map(n => (
          <i style={{ animationDelay: -n * 1.1 + 's' }} key={n} />
        ))}
      </div>
      <div className="falls">
        {Array.from({ length: 7 }, (_, i) => (
          <b key={i} style={{ left: i * 13 + '%', animationDelay: -i * 0.31 + 's' }} />
        ))}
      </div>
      {sim.world.things.map(creature)}
      {sim.effects.map(f => (
        <Effect
          key={f.id}
          sim={sim}
          fx={f}
          pics={pics}
          eat={fx => {
            sim.eat(fx, selected)
            ding?.(780)
            paint(n => n + 1)
            view.current?.()
          }}
        />
      ))}
    </div>
  )
}
