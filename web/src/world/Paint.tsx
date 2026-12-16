import { useCallback, useRef, useEffect, useState, useMemo } from 'react'
import { Check, Eraser, Redo2, Sparkles, Trash2, Undo2 } from 'lucide-react'
import { IconButton, Modal } from '../ui/shared'
import { crop, loadInk, looks, png, relief, tints, type Drawing, type Look } from './clay'
import type { Thing } from './engine'
import { readSketch, suggestedAnimal, type Sketch } from './sketch'
import { dollPicture, type Recipe } from './doll'
import { DollOptions } from './DollOptions'
import type { Scene } from './story/model'
import { notify } from '../state'
const palette = [
  '#382f54',
  '#aa69ea',
  '#486ffe',
  '#2aabd7',
  '#25b880',
  '#92c734',
  '#ffcb3a',
  '#ff8736',
  '#ff595b',
  '#ff92cd',
  '#ffffff',
]
type PaintProps = {
  close: () => void
  apply: (drawing: Drawing) => void | Promise<void>
  isProp?: boolean
  suggestedName?: string
  scene?: Scene
  label?: string
  initial?: Thing
  backdrop?: { painting: string; paper: string; src?: string }
}
export function Paint({
  close,
  apply,
  isProp,
  suggestedName,
  scene,
  label = '带它上岛',
  initial,
  backdrop,
}: PaintProps) {
  const [phase, setPhase] = useState<'draw' | 'show'>(initial ? 'show' : 'draw')
  const [skin, style] = useState<Exclude<Look, 'paper'>>(
    initial?.look && initial.look !== 'paper' && initial.look !== 'doll' ? initial.look : 'clay',
  )
  const [view, changeView] = useState<'paper' | 'relief' | 'doll'>(
    initial?.look === 'doll' ? 'doll' : initial?.look === 'paper' ? 'paper' : 'relief',
  )
  const [sketch, analyze] = useState<Sketch>()
  const [chosen, customize] = useState<Partial<Recipe>>(initial?.doll || {})
  const paper = view === 'paper',
    toy = view === 'doll'

  const [original, setOriginal] = useState(initial?.original || initial?.image || '')
  const [render, show] = useState<(look: Look) => string>()
  const [busy, wait] = useState(false)
  const w = backdrop ? 960 : 800,
    h = backdrop ? 540 : 560
  const ready = useRef(!initial && !backdrop?.painting)
  const [loading, block] = useState(!ready.current)
  useEffect(() => {
    if (!original || phase !== 'show') return
    let stale = false
    loadInk(original)
      .then(img => {
        if (stale) return
        analyze(readSketch(img))
        const render = relief(img, !!initial && !initial.original && initial.image === original)
        show(() => render)
      })
      .catch(() => {
        if (!stale) {
          notify('原图没有打开，可以重新画一个。')
          setPhase('draw')
        }
      })
    return () => {
      stale = true
    }
  }, [original, phase, initial])
  const board = useRef<HTMLCanvasElement>(null)
  const history = useRef<ImageData[]>([]),
    point = useRef<number | null>(null)
  const [index, choose] = useState(0),
    [pen, select] = useState(palette[0]),
    [radius, size] = useState(17),
    [name, rename] = useState(initial?.name || suggestedName || (isProp ? '我的宝贝' : '小点点'))
  const kind = chosen.kind || (sketch ? suggestedAnimal(sketch, name) : 'free')
  const recipe = useMemo<Recipe>(
    () => ({ kind, colour: 'auto', accessory: 'auto', expression: 'smile', ...chosen }),
    [kind, chosen],
  )
  const doll = useMemo(
    () => (sketch && phase === 'show' ? dollPicture(sketch, recipe) : ''),
    [sketch, recipe, phase],
  )
  const ctx = () => board.current!.getContext('2d', { willReadFrequently: true })!
  function checkpoint() {
    const next = history.current.slice(0, index + 1)
    next.push(ctx().getImageData(0, 0, w, h))
    history.current = next.slice(-22)
    choose(history.current.length - 1)
  }
  // Radix mounts the portal after the parent effect. Capture the blank canvas only once it exists.
  const bindBoard = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      board.current = canvas
      if (canvas && history.current.length === 0)
        history.current = [
          canvas
            .getContext('2d', { willReadFrequently: true })!
            .getImageData(0, 0, canvas.width, canvas.height),
        ]
      const start = backdrop?.painting || initial?.original || initial?.image
      if (canvas && start && !ready.current) {
        loadInk(start)
          .then(img => {
            if (board.current !== canvas || ready.current) return
            const c = ctx()
            if (backdrop) c.drawImage(img, 0, 0, w, h)
            else c.drawImage(img, (w - h) / 2, 0, h, h)
            history.current = [c.getImageData(0, 0, w, h)]
            ready.current = true
            block(false)
          })
          .catch(() => {
            notify('画作未能打开，请重新试试。')
          })
      }
    },
    [w, h, initial, backdrop?.painting],
  )
  function jump(n: number) {
    if (history.current[n]) {
      ctx().putImageData(history.current[n], 0, 0)
      choose(n)
    }
  }
  function draw(e: React.PointerEvent<HTMLCanvasElement>, start = false) {
    if (!ready.current) return
    if (start) {
      if (point.current !== null) return
      point.current = e.pointerId
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (e.pointerId !== point.current) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * w,
      y = ((e.clientY - r.top) / r.height) * h
    const c = ctx()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.strokeStyle = pen || '#000'
    c.lineWidth = pen ? radius : radius * 2
    c.globalCompositeOperation = pen ? 'source-over' : 'destination-out'
    if (start) {
      c.beginPath()
      c.moveTo(x + 0.05, y + 0.05)
    }
    c.lineTo(x, y)
    c.stroke()
    c.beginPath()
    c.moveTo(x, y)
  }
  function finish() {
    if (point.current !== null) {
      point.current = null
      checkpoint()
    }
  }
  async function send() {
    if (busy || loading) return
    if (!backdrop && phase === 'draw') {
      const ink = crop(board.current!)
      if (!ink) return notify('先画几笔，看看它能变成什么！')
      show(undefined)
      analyze(undefined)
      setOriginal(ink)
      setPhase('show')
      if (!initial && !toy) changeView('relief')
      return
    }
    if (!backdrop && !render) return
    wait(true)
    try {
      if (backdrop) {
        const boardEl = board.current!
        const data = boardEl.getContext('2d')!.getImageData(0, 0, w, h)
        const empty = !new Uint32Array(data.data.buffer).some(n => !!n)
        const webp = boardEl.toDataURL('image/webp', 0.92)
        await apply({
          name: '',
          look: 'paper',
          original: '',
          image: empty ? '' : webp.length < 419000 ? webp : png(boardEl, 418000),
        })
      } else {
        const look = paper ? 'paper' : skin
        if (toy && !doll) return
        await apply({
          name: name.trim() || '小点点',
          original,
          image: toy ? doll : render!(look),
          look: toy ? 'doll' : look,
          doll: toy ? recipe : null,
        })
      }
    } finally {
      wait(false)
    }
  }
  return (
    <Modal
      title={
        backdrop
          ? '画我的场景'
          : isProp
            ? phase === 'draw'
              ? '画一个道具'
              : '给道具换个模样'
            : phase === 'draw'
              ? '画一个新伙伴'
              : '给主角换个模样'
      }
      cls={
        'paint-sheet' +
        (backdrop ? ' landscape-sheet' : phase === 'show' ? ' preview-sheet' + (toy ? ' doll-sheet' : '') : '')
      }
      close={close}
    >
      <div hidden={phase !== 'draw'}>
        <div className="brushes">
          {[8, 17, 32].map(r => (
            <IconButton
              label={'笔尖 ' + r}
              onClick={() => {
                size(r)
                if (!pen) select(palette[0])
              }}
              key={r}
              className={r === radius ? 'in-use' : ''}
            >
              <b style={{ width: r * 0.64, height: r * 0.64 }} />
            </IconButton>
          ))}
          <IconButton label="橡皮擦" className={!pen ? 'in-use' : ''} onClick={() => select('')}>
            <Eraser size={18} />
          </IconButton>
          <div className="grow" />
          <IconButton label="撤销" disabled={index < 1} onClick={() => jump(index - 1)}>
            <Undo2 size={19} />
          </IconButton>
          <IconButton
            label="重做"
            disabled={index >= history.current.length - 1}
            onClick={() => jump(index + 1)}
          >
            <Redo2 size={19} />
          </IconButton>
          <IconButton
            label="清空画板"
            onClick={() => {
              ctx().clearRect(0, 0, w, h)
              checkpoint()
            }}
          >
            <Trash2 size={18} />
          </IconButton>
        </div>
        <div
          className="artboard"
          style={
            backdrop
              ? {
                  background:
                    backdrop.paper +
                    (backdrop.src ? ' url(' + backdrop.src + ') center / cover no-repeat' : ''),
                }
              : undefined
          }
        >
          <canvas
            aria-label={backdrop ? '背景画板' : '生命画板'}
            ref={bindBoard}
            width={w}
            height={h}
            onPointerDown={e => draw(e, true)}
            onPointerMove={e => draw(e)}
            onPointerUp={finish}
            onPointerCancel={finish}
          />
        </div>
        <div className="palette">
          {palette.map((color, i) => (
            <button
              key={color}
              aria-label={
                ['墨色', '紫色', '蓝色', '浅蓝色', '绿色', '草绿色', '黄色', '橙色', '红色', '粉色', '白色'][i]
              }
              onClick={() => select(color)}
              data-on={color === pen}
              style={{ background: color }}
            >
              {pen === color && <Check size={15} color={i === 10 ? '#555' : 'white'} />}
            </button>
          ))}
        </div>
      </div>
      {phase === 'show' && (
        <>
          <div className="skin-options">
            <button data-current={paper} onClick={() => changeView('paper')}>
              <img alt="" src={original} />
              <span>{paper && <Check size={16} />}保留原画</span>
            </button>
            <button data-current={view === 'relief'} onClick={() => changeView('relief')}>
              {render ? <img alt="" src={render(skin)} /> : <b>正在上色…</b>}
              <span>{view === 'relief' && <Check size={16} />}黏土风</span>
            </button>
            <button
              data-current={toy}
              onClick={() => changeView('doll')}
              aria-label="捏成玩偶"
              aria-pressed={toy}
            >
              {doll ? <img alt="" src={doll} /> : <b>捏一捏…</b>}
              <span>{toy ? <Check size={16} /> : <Sparkles size={15} />}捏成玩偶</span>
            </button>
          </div>
          {toy && sketch && doll && (
            <DollOptions
              recipe={recipe}
              scene={scene}
              change={patch => customize(s => ({ ...s, ...patch }))}
              picture={doll}
              sketch={sketch}
              original={original}
            />
          )}
          {toy ? (
            <div className="doll-explain">
              <span>
                {sketch?.hasEyes ? '参考了眼睛的位置、脸型和用色。' : '参考了画的轮廓和用色。'}
                造型在本机完成，原画会保留。
              </span>
              <button onClick={() => setPhase('draw')}>回去改画</button>
            </div>
          ) : (
            <>
              <div className="tint-options">
                {(Object.keys(tints) as (keyof typeof tints)[]).map(key => (
                  <button
                    key={key}
                    title={looks[key]}
                    aria-label={looks[key]}
                    data-current={key === skin && !paper}
                    onClick={() => {
                      style(key)
                      changeView('relief')
                    }}
                    style={{ background: 'rgb(' + tints[key].join(',') + ')' }}
                  />
                ))}
                <button onClick={() => setPhase('draw')}>回去改画</button>
              </div>
              <p className="hint">选「捏成玩偶」试穿舞台造型，也可以保留原画。美化在本机完成。</p>
            </>
          )}
        </>
      )}
      <div className="paint-foot">
        {!backdrop && (
          <input
            aria-label={isProp ? '道具名字' : '伙伴名字'}
            className="input"
            placeholder={isProp ? '给道具取个名' : '给伙伴取个名'}
            maxLength={12}
            value={name}
            onChange={e => rename(e.target.value)}
          />
        )}
        <button className="primary" disabled={loading || busy || (phase === 'show' && !render)} onClick={send}>
          <Sparkles size={17} />
          {phase === 'draw' && !backdrop ? '美化预览' : label}
        </button>
      </div>
    </Modal>
  )
}
