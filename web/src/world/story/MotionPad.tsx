import { useRef, useState, useEffect, type PointerEvent } from 'react'
import { Check, Play, Undo2 } from 'lucide-react'
import { Modal } from '../../ui/shared'
import type { Thing } from '../engine'
import { pointAt, type Point, type Beat, type Scene } from './model'
import { CanvasStage } from './Stage'
import { anchor, Director } from './director'
import { resample } from './trace'

export function MotionPad({
  scene,
  beat,
  actors,
  close,
  apply,
}: {
  scene: Scene
  beat: number
  actors: Thing[]
  close: () => void
  apply: (step: Beat) => void
}) {
  const origin = anchor(scene, beat)
  const original = scene.steps[beat]
  const [line, show] = useState<Point[]>([origin, ...(original.path || []), original])
  const stroke = useRef<Point[] | null>(null)
  const [view, setView] = useState<Director>()
  const [, step] = useState(0)
  const last = line.at(-1)!
  const part = { ...original, x: last.x, y: last.y, path: line.slice(1, -1) }
  const stage = {
    ...scene,
    start: part.actor ? scene.start : origin,
    objects: scene.objects.map(o => (o.id === part.actor ? { ...o, ...origin } : o)),
    steps: [part],
    magic: [],
  }
  useEffect(() => {
    if (!view) return
    let frame = 0,
      before = performance.now()
    function render(now: number) {
      view!.tick(Math.min(0.1, (now - before) / 1000))
      before = now
      step(v => v + 1)
      if (view!.status === 'playing') frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)
    return () => cancelAnimationFrame(frame)
  }, [view])
  function point(e: PointerEvent<SVGSVGElement>) {
    return pointAt(e.currentTarget, e.clientX, e.clientY)
  }
  function draw(e: PointerEvent<SVGSVGElement>, end = false) {
    const path = stroke.current
    if (!path || !e.isPrimary) return
    const p = point(e),
      prior = path.at(-1)!
    if (Math.hypot(p.x - prior.x, p.y - prior.y) > 0.45 && path.length < 2000) path.push(p)
    if (end) {
      stroke.current = null
      show([origin, ...resample(path), p])
    } else show(path.slice())
  }
  return (
    <Modal title={'画出第 ' + (beat + 1) + ' 个动作的路线'} close={close} cls="trace-sheet">
      <p className="hint">手指或鼠标沿着舞台画一笔。主角会从起点出发，顺着线走到最后。</p>
      <CanvasStage scene={stage} actors={actors} director={view} paused={view?.status !== 'playing'}>
        <svg
          className="trace-pad"
          viewBox="0 0 160 90"
          aria-label="画运动路线"
          onPointerDown={e => {
            if (!e.isPrimary) return
            e.currentTarget.setPointerCapture(e.pointerId)
            setView(undefined)
            stroke.current = [origin, point(e)]
            show(stroke.current)
          }}
          onPointerMove={e => draw(e)}
          onPointerUp={e => draw(e, true)}
          onPointerCancel={() => {
            stroke.current = null
            show([origin, ...(original.path || []), original])
          }}
        >
          <polyline
            points={line.map(p => [p.x * 1.6, p.y * 0.9].join(',')).join(' ')}
            stroke="#50329890"
            strokeWidth={1.45}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <polyline
            points={line.map(p => [p.x * 1.6, p.y * 0.9].join(',')).join(' ')}
            stroke="white"
            strokeWidth={0.75}
            strokeLinecap="round"
            strokeDasharray="1.1 1.45"
            fill="none"
          />
          <circle
            cx={origin.x * 1.6}
            cy={origin.y * 0.9}
            r={1.7}
            fill="#00b898"
            stroke="white"
            strokeWidth={0.45}
          />
          <circle cx={last.x * 1.6} cy={last.y * 0.9} r={2} fill="#8651fb" stroke="white" strokeWidth={0.45} />
        </svg>
      </CanvasStage>
      <div className="modal-buttons">
        <button
          className="secondary"
          onClick={() => {
            setView(undefined)
            show([origin, last])
          }}
        >
          <Undo2 size={16} />
          改回直线
        </button>
        <button className="secondary" onClick={() => setView(new Director(stage))}>
          <Play size={16} />
          试走一次
        </button>
        <button className="primary" onClick={() => apply(part)}>
          <Check size={16} />
          用这条路线
        </button>
      </div>
    </Modal>
  )
}
