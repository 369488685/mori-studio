import { useEffect, useRef, useState } from 'react'
import type { Full, Version } from '../../types'
import { pathFor, send } from '../../api'
import { describe, guardNavigation, notify } from '../../state'
import type { WorldData } from '../engine'
import { essential } from './director'

export type Volume = WorldData & { story: NonNullable<WorldData['story']> }
type Revision = { value: Volume; message: string }
export function useJournal(initial: Full<WorldData>, preview: number) {
  const [book, put] = useState(initial.payload as Volume)
  const [info, set] = useState(initial)
  const [state, phase] = useState<'stored' | 'waiting' | 'saving' | 'error'>('stored')
  const [problem, fail] = useState('')
  const [history, back] = useState<Volume[]>([]),
    [future, next] = useState<Volume[]>([])
  const version = useRef(initial.current),
    local = useRef<Revision | null>(null)
  const working = useRef<Promise<boolean> | null>(null),
    timer = useRef(0)
  const undoGroup = useRef({ at: 0, message: '' })
  function flush(): Promise<boolean> {
    window.clearTimeout(timer.current)
    if (working.current) return working.current
    if (!local.current || preview) return Promise.resolve(true)
    phase('saving')
    fail('')
    async function process() {
      try {
        while (local.current) {
          const current: Revision = local.current
          const safe = {
            ...current.value,
            story: {
              scenes: current.value.story.scenes.map(s => ({
                ...s,
                title: s.title.trim() || '我的故事',
                exits: s.exits.map(e => ({ ...e, label: e.label.trim() || '出发' })),
              })),
            },
          }
          const result = await send<Version>(pathFor(initial.id) + '/world', {
            world: safe,
            base: version.current,
            message: current.message,
          })
          version.current = result.n
          set(v => ({
            ...v,
            payload: current.value,
            current: result.n,
            versions: [result, ...v.versions].slice(0, 100),
          }))
          if (local.current === current) local.current = null
        }
        phase('stored')
        return true
      } catch (e) {
        fail(describe(e))
        phase('error')
        return false
      } finally {
        working.current = null
      }
    }
    return (working.current = process())
  }
  useEffect(() => {
    if (preview) return
    const leave = (e: BeforeUnloadEvent) => {
      if (local.current) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    const save = () => {
      if (document.hidden && local.current) void flush()
    }
    const clear = guardNavigation(() => {
      if (!local.current) return true
      notify('作品还没保存，请先完成保存或导出。')
      void flush()
      return false
    })
    window.addEventListener('beforeunload', leave)
    document.addEventListener('visibilitychange', save)
    return () => {
      window.clearTimeout(timer.current)
      window.removeEventListener('beforeunload', leave)
      document.removeEventListener('visibilitychange', save)
      clear()
    }
  }, [preview])
  function record(value: Volume, message: string, group = false, undoing = false) {
    if (preview) return false
    const error = value.story.scenes.map(essential).find(Boolean)
    if (error) {
      notify(error + '，可以直接换一种道具。')
      return false
    }
    if (value.story.scenes.length > 12) {
      notify('这个故事已经有 12 幕了。请另开一个故事吧。')
      return false
    }
    const bytes =
      value.story.scenes.reduce((total, s) => total + s.painting.length, 0) +
      value.things.reduce((total, t) => total + (t.image?.length || 0) + (t.original?.length || 0), 0)
    if (bytes > 2500000) {
      notify('画作已满，先移走不用的背景或角色吧。')
      return false
    }
    const last = undoGroup.current
    if (!undoing) {
      if (!group || message !== last.message || performance.now() - last.at > 1400)
        back(h => [...h.slice(-39), book])
      next([])
    }
    undoGroup.current = { at: performance.now(), message: group ? message : '' }
    local.current = { value, message }
    put(value)
    phase('waiting')
    fail('')
    window.clearTimeout(timer.current)
    if (group) timer.current = window.setTimeout(() => void flush(), 750)
    else void flush()
    return true
  }
  function undo() {
    if (!history.length) return
    next(f => [...f, book])
    record(history[history.length - 1], '撤销上一步', false, true)
    back(history.slice(0, -1))
  }
  function redo() {
    if (!future.length) return
    back(h => [...h, book])
    record(future[future.length - 1], '重做上一步', false, true)
    next(future.slice(0, -1))
  }
  function discard() {
    window.clearTimeout(timer.current)
    local.current = null
  }
  return {
    book,
    info,
    state,
    problem,
    record,
    flush,
    undo,
    redo,
    discard,
    canUndo: !!history.length,
    canRedo: !!future.length,
    rename: (title: string) => set(old => ({ ...old, title })),
  }
}
