import * as Dialog from '@radix-ui/react-dialog'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, ChevronsUpDown, LoaderCircle, Mic, MicOff, X } from 'lucide-react'
import { go, notify } from '../state'
import { updateInfo } from '../api'
import type { Info } from '../types'
import type { ReactNode, ButtonHTMLAttributes } from 'react'
export function IconButton({
  label,
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" title={label} aria-label={label} className={'icon-btn ' + className} {...props}>
      {children}
    </button>
  )
}
export function Brand({ mini = false }: { mini?: boolean }) {
  return (
    <a href="#/" aria-label="Mori 创作台" className="brand">
      <img alt="" src="./mori.svg" />
      {!mini && <strong>Mori</strong>}
    </a>
  )
}
export function Modal({
  title,
  open = true,
  children,
  close,
  cls = '',
}: {
  title: string
  open?: boolean
  children: ReactNode
  close: () => void
  cls?: string
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={on => {
        if (!on) close()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content className={'modal ' + cls} aria-describedby={undefined}>
          <div className="modal-title">
            <Dialog.Title>{title}</Dialog.Title>
            <IconButton label="关闭" onClick={close}>
              <X size={20} />
            </IconButton>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
export function Wait({ text = '正在打开工作台' }: { text?: string }) {
  return (
    <div className="wait">
      <LoaderCircle className="spin" size={25} />
      {text}
    </div>
  )
}
export function Lost({ message }: { message: string }) {
  return (
    <div className="wait flex-col">
      <Brand />
      <p>{message}</p>
      <button className="primary" onClick={() => go('')}>
        返回创作台
      </button>
    </div>
  )
}
export function ProjectName({ p, onSave }: { p: Info; onSave: (name: string) => void }) {
  const [editing, edit] = useState(false),
    [name, rename] = useState(p.title)
  return (
    <>
      <button
        className="project-name"
        onClick={() => {
          rename(p.title)
          edit(true)
        }}
        title="重命名作品"
      >
        <span>{p.title}</span>
        <ChevronsUpDown size={14} />
      </button>
      {editing && (
        <Modal title="重命名作品" close={() => edit(false)}>
          <form
            className="flow"
            onSubmit={async e => {
              e.preventDefault()
              if (!name.trim()) return
              try {
                await updateInfo(p.id, { title: name.trim() })
                onSave(name.trim())
                edit(false)
              } catch {
                notify('重命名失败，请重试。')
              }
            }}
          >
            <input
              className="input"
              maxLength={60}
              aria-label="作品名称"
              value={name}
              onChange={e => rename(e.target.value)}
            />
            <button className="primary" disabled={!name.trim()}>
              <Check size={17} />
              保存
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
export function Back() {
  return (
    <IconButton label="返回创作台" onClick={() => go('')}>
      <ArrowLeft size={20} />
    </IconButton>
  )
}
type Recognition = {
  lang: string
  start: () => void
  abort: () => void
  onresult: (e: { results: { transcript: string }[][] }) => void
  onerror: () => void
  onend: () => void
}
export function Speech({ accept }: { accept: (s: string) => void }) {
  if (import.meta.env.MODE === 'pages') return null
  const rec = useRef<Recognition | null>(null)
  const [on, setOn] = useState(false)
  const [tip, setTip] = useState(false)
  useEffect(
    () => () => {
      if (rec.current) {
        rec.current.onerror = () => {}
        rec.current.abort()
      }
    },
    [],
  )
  function start() {
    setTip(false)
    const win = window as unknown as Record<string, new () => Recognition>
    const Recognizer = win.SpeechRecognition || win.webkitSpeechRecognition
    if (!Recognizer) {
      notify('当前浏览器不支持语音识别。可以打字或选择图标。')
      return
    }
    try {
      const r = new Recognizer()
      rec.current = r
      r.lang = 'zh-CN'
      r.onresult = e => accept(e.results[0][0].transcript)
      r.onerror = () => {
        notify('没听清或麦克风不可用，试试打字或选择图标。')
        setOn(false)
      }
      r.onend = () => setOn(false)
      r.start()
      setOn(true)
    } catch {
      setOn(false)
      notify('这个环境暂时无法使用语音。')
    }
  }
  return (
    <>
      <IconButton
        label={on ? '停止听写' : '语音输入'}
        className={on ? 'mic recording' : 'mic'}
        onClick={() => {
          if (on) {
            rec.current?.abort()
            setOn(false)
          } else setTip(true)
        }}
      >
        {on ? <MicOff size={19} /> : <Mic size={19} />}
      </IconButton>
      {tip && (
        <Modal title="用声音说出想法" close={() => setTip(false)}>
          <p className="hint">
            请在家长陪伴下使用。浏览器可能把声音交给语音服务处理。Mori
            不保存录音，听写后由你确认文字。请不要说出真实姓名或住址。
          </p>
          <div className="modal-buttons">
            <button onClick={() => setTip(false)} className="secondary">
              先打字
            </button>
            <button className="primary" onClick={start}>
              开始听写
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
