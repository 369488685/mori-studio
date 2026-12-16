import { useState, useEffect, useRef } from 'react'
import { CircleCheck, Database, Download, Lock, RefreshCw, Upload, Code2, SquarePen } from 'lucide-react'
import { describe, download, notify } from '../state'
import { request, pathFor, send } from '../api'
import type { AppData, Full, RecordData } from '../types'
import { Modal, IconButton } from '../ui/shared'
import './data.css'

function renderValue(value: unknown) {
  if (typeof value === 'boolean') return value ? '是' : '否'
  if (typeof value === 'string') return value
  if (value == null) return '—'
  return JSON.stringify(value)
}
function flatten(value: unknown) {
  if (Array.isArray(value)) {
    if (!value.length) return []
    if (value.every(v => Array.isArray(v)))
      return value.map(v =>
        Object.fromEntries(v.map((x: unknown, i: number) => ['第 ' + (i + 1) + ' 列', x])),
      ) as RecordData[]
    if (value.every(v => v !== null && typeof v === 'object' && !Array.isArray(v))) return value as RecordData[]
    return value.map(v => ({ 值: v })) as RecordData[]
  }
  if (value !== null && typeof value === 'object')
    return Object.entries(value).map(([field, val]) => ({ 字段: field, 值: val })) as RecordData[]
  return [{ 值: value }] as RecordData[]
}
export function DataPanel({
  project,
  close,
  updated,
}: {
  project: Full
  close: () => void
  updated: () => void
}) {
  const [current, show] = useState<AppData>()
  const [error, fail] = useState(''),
    [busy, lock] = useState(false)
  const [view, mode] = useState<'table' | 'json' | 'api'>('table')
  const [draft, change] = useState(''),
    [name, choose] = useState('')
  const [confirm, accept] = useState(false)
  const upload = useRef<HTMLInputElement>(null)
  const api = pathFor(project.id) + '/data'
  const digest = JSON.stringify(current?.data, null, 2)
  const dirty = !!current && digest !== draft
  async function refresh() {
    lock(true)
    fail('')
    try {
      const r = await request<AppData>(api)
      show(r)
      change(JSON.stringify(r.data, null, 2))
      choose(Object.keys(r.data)[0] || '')
    } catch (e) {
      fail(describe(e))
    } finally {
      lock(false)
    }
  }
  useEffect(() => {
    refresh()
  }, [api])
  function backup() {
    download(
      project.title + '-数据-r' + current?.revision + '.json',
      new Blob([JSON.stringify(current, null, 2)], { type: 'application/json' }),
    )
  }
  async function file(f?: File) {
    if (!f) return
    if (f.size > 3000000) return notify('请选择不超过 3 MB 的数据备份')
    try {
      const value = JSON.parse(await f.text())
      const data = typeof value?.revision === 'number' && value?.data ? value.data : value
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error()
      change(JSON.stringify(data, null, 2))
      mode('json')
      fail('')
    } catch {
      fail('没有读到有效的 JSON 对象，原数据未修改。')
    }
  }
  async function save() {
    if (!current) return
    accept(false)
    lock(true)
    fail('')
    try {
      const data = JSON.parse(draft)
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('数据需要是一个 JSON 对象')
      await send<AppData>(api, { revision: current.revision, data }, 'PUT')
      updated()
      notify('已更新数据库，正在重新加载预览。')
    } catch (e) {
      fail(e instanceof SyntaxError ? '请检查 JSON 的引号、逗号和括号。' : describe(e))
    } finally {
      lock(false)
    }
  }
  const entries = Object.entries(current?.data || {})
  const rows = flatten(current?.data[name]),
    columns = [...new Set(rows.flatMap(r => Object.keys(r)))].slice(0, 24)
  const collections = Object.entries(project.payload.initial).filter(
    ([k, v]) =>
      /^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(k) &&
      Array.isArray(v) &&
      v.every(r => r && typeof r === 'object' && !Array.isArray(r)),
  )
  const constraints = project.payload.constraints || []
  return (
    <Modal title="应用数据" cls="db-modal" close={close}>
      <div className="db-top">
        <span>
          <Database size={15} /> {import.meta.env.MODE === 'pages' ? 'IndexedDB' : 'SQLite'} · 修订{' '}
          {current?.revision ?? '…'}
        </span>
        <span>
          <Lock size={13} />
          本项目独立
        </span>
        <div className="grow" />
        <IconButton label="重新读取数据" disabled={busy || dirty} onClick={refresh}>
          <RefreshCw size={15} />
        </IconButton>
        <button className="secondary" disabled={!current} onClick={backup}>
          <Download size={15} />
          备份
        </button>
      </div>
      <div className="db-tabs">
        {(['table', 'json', 'api'] as const).map((k, i) => (
          <button key={k} data-on={k === view} onClick={() => mode(k)}>
            {['数据浏览', '编辑与导入', '接口与约束'][i]}
            {k === 'json' && dirty ? ' •' : ''}
          </button>
        ))}
      </div>
      {view === 'table' && current && (
        <div className="db-grid">
          <nav>
            {entries.map(([key, v]) => (
              <button key={key} data-on={name === key} onClick={() => choose(key)}>
                <span>{key}</span>
                <small>{Array.isArray(v) ? v.length : '1'}</small>
              </button>
            ))}
          </nav>
          <div className="db-details">
            {entries.length && rows.length ? (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    {columns.map(c => (
                      <th key={c}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 500).map((row, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      {columns.map(c => (
                        <td key={c}>{renderValue(row[c]).slice(0, 240)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="hint">还没有记录，先到应用里添加一些数据。</p>
            )}
          </div>
        </div>
      )}
      {view === 'json' && (
        <div className="edit-data">
          <textarea
            className="input"
            aria-label="应用数据 JSON"
            spellCheck={false}
            value={draft}
            onChange={e => {
              change(e.target.value)
              fail('')
            }}
          />
          <input
            ref={upload}
            type="file"
            hidden
            accept=".json"
            aria-label="导入数据文件"
            onChange={e => {
              file(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <div className="db-actions">
            <button className="secondary" onClick={() => upload.current?.click()}>
              <Upload size={14} />
              导入备份
            </button>
            <button
              className="secondary"
              onClick={() => change(JSON.stringify(project.payload.initial, null, 2))}
            >
              用初始数据
            </button>
            <div className="grow" />
            <button className="primary" disabled={busy || !dirty || !current} onClick={() => accept(true)}>
              <SquarePen size={15} />
              写入数据
            </button>
          </div>
        </div>
      )}
      {view === 'api' && (
        <div className="db-apis">
          <h3>
            <Code2 size={18} />
            导出项目的 FastAPI 接口
          </h3>
          <p className="hint">在独立工程中运行后端后可访问 /docs。下列地址对应导出项目。</p>
          <code>GET · PUT　/api/data</code>
          <code>POST　/api/quote</code>
          {collections.map(([k]) => (
            <div key={k}>
              <code>GET · POST　/api/records/{k}</code>
              <code>
                PUT · DELETE　/api/records/{k}/{'{index}'}
              </code>
            </div>
          ))}
          <h3>
            <CircleCheck size={16} />
            字段校验
          </h3>
          {constraints.length ? (
            constraints.map((c, i) => (
              <div className="db-field" key={i}>
                <b>{c.field}</b>
                <span>{c.kind}</span>
                {c.unique && <span>唯一</span>}
                {c.required !== false && <span>必填</span>}
                {c.minimum != null && <span>≥ {c.minimum}</span>}
                {c.maximum != null && <span>≤ {c.maximum}</span>}
              </div>
            ))
          ) : (
            <p className="hint">当前使用通用 JSON 存储，可在代码的 app.json 中添加 constraints。</p>
          )}
        </div>
      )}
      {error && (
        <div className="db-error" role="alert">
          {error}
        </div>
      )}
      {confirm && (
        <div className="db-confirm">
          <p>将替换当前业务数据。版本历史只保存代码，建议先下载备份。</p>
          <button className="secondary" onClick={() => accept(false)}>
            取消
          </button>
          <button className="primary" onClick={save}>
            确认写入
          </button>
        </div>
      )}
      {view === 'table' && (
        <p className="hint">预览显示当前数据库的前 500 行、24 列。恢复源码不会回滚业务数据。</p>
      )}
    </Modal>
  )
}
