import type { Signal, Task, Info, Full } from './types'
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (import.meta.env.MODE === 'pages') {
    const { handle } = await import('./pages/workspace')
    return (await handle(path, init)) as T
  }
  let response: Response
  try {
    response = await fetch('/api' + path, { ...init, credentials: 'same-origin' })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new Error('暂时连不上工作台，请检查服务后再试。')
  }
  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    const text = typeof error.detail === 'string' ? error.detail : error.detail?.[0]?.msg
    throw new Error(text || '处理失败，请稍后重试 (' + response.status + ')')
  }
  return init.headers instanceof Headers && init.headers.get('Accept') === 'text/event-stream'
    ? (response as T)
    : response.json()
}
export function send<T>(path: string, body: unknown, method = 'POST') {
  return request<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}
export const pathFor = (id: string) => '/projects/' + id
export const getProject = <T = import('./types').Artifact>(id: string, n?: number) =>
  request<Full<T>>(pathFor(id) + (n ? '?n=' + n : ''))
export const updateInfo = (id: string, patch: Partial<Info> & { memory?: string }) =>
  send<Info>(pathFor(id), patch, 'PATCH')
export const upload = async (id: string, file: File) => {
  const form = new FormData()
  form.append('file', file)
  return request<import('./types').Doc>(pathFor(id) + '/docs', { method: 'POST', body: form })
}

type RunProgress = { id: string; signals: Signal[] }

async function pollRun(
  path: string,
  initial: RunProgress,
  signal: AbortSignal,
  receive: (event: Signal) => void,
) {
  const status = path + '/runs/' + initial.id
  const seen = new Map<string, string>()
  let progress = initial
  for (;;) {
    signal.throwIfAborted()
    for (const event of progress.signals) {
      if (event.type === 'error') throw new Error(event.message)
      const key = event.type === 'step' ? 'step:' + event.key : event.type
      const value = JSON.stringify(event)
      if (seen.get(key) !== value) {
        seen.set(key, value)
        receive(event)
      }
      if (event.type === 'done' || event.type === 'plan') return
    }
    await new Promise(resolve => setTimeout(resolve, 1500))
    signal.throwIfAborted()
    progress = await request<RunProgress>(status, { signal, headers: { Prefer: 'respond-async' } })
  }
}

export async function run(
  id: string,
  base: number,
  task: Task,
  signal: AbortSignal,
  receive: (sig: Signal) => void,
  follow?: string,
) {
  if (import.meta.env.MODE === 'pages') {
    const { generate } = await import('./pages/workspace')
    return generate(id, base, task, signal, receive)
  }
  const path = pathFor(id) + (follow ? '/runs/' + follow : '/run')
  const r = await request<Response>(path, {
    method: follow ? 'GET' : 'POST',
    signal,
    headers: new Headers({
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      Prefer: 'respond-async',
    }),
    body: follow ? undefined : JSON.stringify({ ...task, base }),
  })
  if (r.headers.get('Content-Type')?.includes('application/json')) {
    return pollRun(pathFor(id), await r.json(), signal, receive)
  }
  const reader = r.body!.pipeThrough(new TextDecoderStream()).getReader()
  let buf = '',
    finished = false
  for (;;) {
    const part = await reader.read()
    if (part.done) break
    buf += part.value
    const lines = buf.split('\n')
    buf = lines.pop() || ''
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const s = JSON.parse(line.slice(6)) as Signal
      if (s.type === 'error') throw new Error(s.message)
      if (s.type === 'done' || s.type === 'plan') finished = true
      receive(s)
    }
  }
  if (!finished) throw new Error('连接中断。请刷新确认版本后再试。')
}
