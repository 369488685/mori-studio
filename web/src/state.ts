import { create } from 'zustand'
import { request, send } from './api'
import type { Info, Status, Task } from './types'
type Store = {
  status: Status
  projects: Info[]
  ready: boolean
  offline: boolean
  creating: boolean
  notice: string
  refresh: () => Promise<void>
  toast: (s: string) => void
  first?: { id: string; task: Task }
  entry?: { id: string; mode: 'draw' | 'write' }
  showHelp: boolean
  help: (v: boolean) => void
  create: (
    kind: 'app' | 'world',
    task?: Task,
    file?: File,
    worldMode?: 'story' | 'island' | 'blank' | 'draw' | 'write',
  ) => Promise<void>
}
export const go = (p: string) => {
  location.hash = '#/' + p
}
export function describe(e: unknown) {
  return e instanceof Error ? e.message : '操作没有成功'
}
let clock = 0
let refreshing: Promise<void> | undefined
let guard: (() => boolean) | undefined
export function guardNavigation(check: () => boolean) {
  guard = check
  return () => {
    if (guard === check) guard = undefined
  }
}
export function canLeave() {
  return !guard || guard()
}
export const useStore = create<Store>((set, get) => ({
  ready: false,
  offline: false,
  creating: false,
  projects: [],
  notice: '',
  status: { model: null, database: '', retrieval: '' },
  showHelp: false,
  help: showHelp => set({ showHelp }),
  refresh: () => {
    if (refreshing) return refreshing
    refreshing = (async () => {
      try {
        const status = await request<Status>('/status')
        const projects = await request<Info[]>('/projects')
        set({ status, projects, ready: true, offline: false })
      } catch {
        set({ offline: true, ready: true })
      } finally {
        refreshing = undefined
      }
    })()
    return refreshing
  },
  toast: notice => {
    clearTimeout(clock)
    set({ notice })
    clock = window.setTimeout(() => set({ notice: '' }), 3900)
  },
  create: async (kind, task, file, worldMode = 'story') => {
    if (get().creating) return
    set({ creating: true })
    try {
      if (!get().ready || get().offline) await get().refresh()
      if (get().offline) throw Error('请重新连接创作台。')
      let p: Info
      const title = task?.prompt.slice(0, 20) || ''
      if (file && kind === 'app') {
        const form = new FormData()
        form.append('title', title)
        form.append('file', file)
        p = await request<Info>('/projects/with-document', { method: 'POST', body: form })
      } else
        p = await send<Info>('/projects', {
          kind,
          template:
            kind === 'world'
              ? worldMode === 'draw' || worldMode === 'write'
                ? 'blank'
                : worldMode
              : task?.template,
          title,
        })
      set({
        entry:
          kind === 'world' && (worldMode === 'draw' || worldMode === 'write')
            ? { id: p.id, mode: worldMode }
            : undefined,
        first: task ? { id: p.id, task } : undefined,
        projects: [p, ...get().projects],
      })
      go(kind + '/' + p.id)
    } catch (e) {
      get().toast(describe(e))
    } finally {
      set({ creating: false })
    }
  },
}))
export const notify = (s: string) => useStore.getState().toast(s)
export function download(file: string, blob: Blob) {
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.download = file.replace(/[\\/:*?"<>|]/g, '_')
  a.href = href
  a.click()
  setTimeout(() => URL.revokeObjectURL(href), 20000)
}
