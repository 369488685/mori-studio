import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, LoaderCircle } from 'lucide-react'
import type { AppData, Full, RecordData } from '../types'
import { pathFor, request, send } from '../api'
import { notify, describe, download } from '../state'
import { selection, type Selection, type VisualDraft } from './selection'
import { buildFrame } from './document'
export type TestResult = { title: string; path?: string; ok?: boolean; why?: string }
type PreviewProps = {
  project: Full
  readOnly: boolean
  inspect: boolean
  pick: (s: Selection) => void
  draft?: VisualDraft
  state: (text: string) => void
  report: (results: TestResult[]) => void
  problem: (text: string) => void
}
function frameFor(node: HTMLIFrameElement | null, evt: MessageEvent) {
  return !!node && evt.source === node.contentWindow && evt.data?.mori === true
}
export function Preview({ project, inspect, readOnly, pick, draft, state, report, problem }: PreviewProps) {
  const { payload: p, id } = project
  const frame = useRef<HTMLIFrameElement>(null)
  const [src, setSrc] = useState(''),
    [loadError, issue] = useState('')
  const [unsaved, alert] = useState('')
  const local = useRef<AppData | undefined>(undefined)
  const retry = useRef<() => void>(() => {})
  const setPicker = () =>
    frame.current?.contentWindow?.postMessage({ kind: 'inspect', on: inspect, mori: true }, '*')
  const describeCheck = (test: Full['payload']['checks'][number]) => {
    const verbs = { click: '点击', fill: '填写', select: '选择', see: '看到', absent: '隐藏' }
    const list = test.actions?.length
      ? test.actions.map(a => verbs[a.action] + '「' + a.label + '」' + (a.value ? ' = ' + a.value : ''))
      : test.click
        ? ['点击「' + test.click + '」']
        : []
    return (test.mobile ? '手机 390px · ' : '') + [...list, '应出现「' + test.expect + '」'].join(' → ')
  }
  const tests = useMemo(() => p.checks.map(test => buildFrame(p, p.initial, test)), [p])
  const probes = useRef<(HTMLIFrameElement | null)[]>([])
  const time = useRef(0)
  useEffect(() => {
    setPicker()
  }, [inspect, src])
  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ kind: 'mockup', draft, mori: true }, '*')
  }, [draft, src])
  const picking = useRef(inspect)
  picking.current = inspect
  useEffect(() => {
    let closed = false
    const url = pathFor(id)
    const results: TestResult[] = [
      { title: '页面正常加载' },
      ...p.checks.map(t => ({ title: t.title, path: describeCheck(t) })),
    ]
    const flush = () => report(results.map(r => ({ ...r })))
    problem('')
    flush()
    // Each message is a complete snapshot. Keep just the newest one while a PUT is in flight.
    let revision = 0,
      broken = false,
      saving = false
    let queued: RecordData | undefined
    const sync = async () => {
      if (saving || broken || !queued) return
      saving = true
      if (!closed) state('正在保存')
      while (queued) {
        const snapshot: RecordData = queued
        queued = undefined
        try {
          const result = await send<AppData>(url + '/data', { revision, data: snapshot }, 'PUT')
          revision = result.revision
        } catch (e) {
          broken = true
          queued = queued || snapshot
          local.current = { revision, data: queued }
          if (!closed) alert(describe(e))
          break
        }
      }
      saving = false
      if (!closed) state(broken ? '数据未保存' : '数据已同步')
    }
    retry.current = () => {
      broken = false
      alert('')
      void sync()
    }
    local.current = undefined
    alert('')
    state('正在读入')
    request<AppData>(url + '/data')
      .then(val => {
        if (closed) return
        revision = val.revision
        const data = readOnly ? p.initial : { ...p.initial, ...val.data }
        setSrc(buildFrame(p, data))
        state(readOnly ? '历史预览，仅供试用' : '数据已同步')
      })
      .catch(e => {
        if (!closed) {
          issue(describe(e))
          state('数据读取失败')
        }
      })
    const onMessage = async (e: MessageEvent) => {
      if (!e.data?.mori || closed) return
      const m = e.data
      if (!frameFor(frame.current, e)) {
        const i = probes.current.findIndex(f => frameFor(f, e))
        if (i < 0 || !results[i + 1]) return
        if (m.kind === 'check' || m.kind === 'problem') {
          results[i + 1] = {
            title: p.checks[i].title,
            path: describeCheck(p.checks[i]),
            ok: m.kind === 'check' && m.ok === true,
            why: String(m.why || m.message || '').slice(0, 200),
          }
          flush()
          probes.current[i]?.removeAttribute('srcdoc')
        }
        return
      }
      if (m.kind === 'element' && picking.current && !readOnly) {
        const chosen = selection(m)
        if (chosen) pick(chosen)
      }
      if (m.kind === 'blocked') notify('为保护预览，已阻止跳转到外部站点。')
      if (m.kind === 'ready' && results[0].ok !== false) {
        results[0].ok = true
        flush()
      }
      if (m.kind === 'problem') {
        const err = String(m.message).slice(0, 360)
        results[0] = { title: '页面运行', ok: false, why: err }
        flush()
        problem(err)
      }
      if (m.kind === 'save' && !readOnly && m.data && typeof m.data === 'object' && !Array.isArray(m.data)) {
        queued = m.data as RecordData
        if (broken) local.current = { revision, data: queued }
        else void sync()
      }
      if (m.kind === 'quote' && Array.isArray(m.amounts) && m.amounts.length <= 500) {
        const reply = (v: object) =>
          frame.current?.contentWindow?.postMessage({ mori: true, kind: 'receipt', id: m.id, ...v }, '*')
        try {
          if (readOnly) {
            const total = m.amounts.reduce((a: number, b: number) => a + b, 0)
            const discount = total >= p.pricing.minimum ? Math.min(total, p.pricing.reduction) : 0
            reply({ result: { total, discount, due: total - discount } })
          } else reply({ result: await send(url + '/quote', { amounts: m.amounts }) })
        } catch {
          reply({ error: true })
        }
      }
    }
    window.addEventListener('message', onMessage)
    time.current = window.setTimeout(() => {
      results.forEach(r => {
        if (r.ok === undefined) {
          r.ok = false
          r.why = '等待验证超时'
        }
      })
      flush()
    }, 14000)
    return () => {
      closed = true
      window.removeEventListener('message', onMessage)
      clearTimeout(time.current)
    }
  }, [id, p, readOnly])
  if (loadError)
    return (
      <div className="preview-loading">
        <AlertCircle />
        {loadError}
      </div>
    )
  return (
    <>
      {src ? (
        <iframe
          ref={frame}
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-forms"
          title="应用预览"
          srcDoc={src}
          onLoad={setPicker}
        />
      ) : (
        <div className="preview-loading">
          <LoaderCircle className="spin" />
          正在加载应用
        </div>
      )}
      {unsaved && (
        <div className="sync-issue" role="alert">
          <span>{unsaved}</span>
          <button
            onClick={() =>
              download(
                project.title + '-未同步数据.json',
                new Blob([JSON.stringify(local.current, null, 2)], { type: 'application/json' }),
              )
            }
          >
            下载草稿
          </button>
          <button onClick={() => retry.current()}>重试保存</button>
        </div>
      )}
      {tests.map((src, i) => (
        <iframe
          key={i}
          title={'独立验收 ' + (i + 1)}
          className="test-probe"
          style={p.checks[i].mobile ? { width: 390, height: 844 } : undefined}
          aria-hidden
          tabIndex={-1}
          ref={f => {
            probes.current[i] = f
          }}
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-forms"
          srcDoc={src}
        />
      ))}
    </>
  )
}
