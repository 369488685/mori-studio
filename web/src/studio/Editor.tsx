import CodeMirror from '@uiw/react-codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { css } from '@codemirror/lang-css'
import { useMemo, useState } from 'react'
import { Copy, Play } from 'lucide-react'
import { notify, describe } from '../state'
import type { Full } from '../types'
import { send, pathFor } from '../api'
export default function Editor({
  p,
  applied,
  locked,
  dirty,
}: {
  p: Full
  applied: () => void
  locked: boolean
  dirty: (v: boolean) => void
}) {
  const [files, change] = useState(p.files)
  const [name, choose] = useState('App.jsx')
  const [err, fail] = useState(''),
    [busy, working] = useState(false)
  const managed = name.endsWith('.py')
  const extensions = useMemo(
    () => (managed ? [python()] : name === 'style.css' ? [css()] : [javascript({ jsx: true })]),
    [name, managed],
  )
  const modified = Object.entries(files).some(([k, v]) => v !== p.files[k])
  async function save() {
    working(true)
    fail('')
    try {
      const config = JSON.parse(files['app.json'])
      const code = {
        ...p.payload,
        jsx: files['App.jsx'],
        css: files['style.css'],
        initial: config.initial,
        name: config.name,
        pricing: config.pricing,
        constraints: config.constraints,
        checks: config.checks,
      }
      await send(pathFor(p.id) + '/edit', { base: p.current, code })
      dirty(false)
      applied()
    } catch (e) {
      fail(describe(e))
    } finally {
      working(false)
    }
  }
  return (
    <div className="source-editor">
      <div className="source-tabs">
        {Object.keys(files).map(k => (
          <button key={k} className={name === k ? 'on' : ''} onClick={() => choose(k)}>
            {k}
            {files[k] !== p.files[k] ? ' •' : ''}
          </button>
        ))}
      </div>
      <div className="editor-host">
        <CodeMirror
          key={name}
          value={files[name]}
          readOnly={locked || managed}
          extensions={extensions}
          onChange={v => {
            const next = { ...files, [name]: v }
            change(next)
            dirty(Object.keys(next).some(k => next[k] !== p.files[k]))
          }}
          style={{ height: '100%' }}
          height="100%"
          basicSetup={{ highlightActiveLine: true, lineNumbers: true, foldGutter: false }}
        />
      </div>
      {err && <div className="code-error">{err}</div>}
      <div className="source-foot">
        <span>
          {managed
            ? '托管数据服务 · 可在导出后自行修改'
            : locked
              ? '暂时只读'
              : modified
                ? '修改待应用'
                : '当前版本源码'}
        </span>
        {modified && (
          <button
            className="secondary"
            disabled={busy}
            onClick={() => {
              if (window.confirm('确定放弃这次源码修改吗？')) {
                change(p.files)
                dirty(false)
                fail('')
              }
            }}
          >
            放弃修改
          </button>
        )}
        <button
          className="secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(files[name])
              notify('已复制 ' + name)
            } catch {
              notify('请在编辑器内选中源码复制')
            }
          }}
        >
          <Copy size={14} />
          复制
        </button>
        <button className="primary" disabled={locked || busy || !modified} onClick={save}>
          <Play size={14} />
          保存并运行
        </button>
      </div>
    </div>
  )
}
