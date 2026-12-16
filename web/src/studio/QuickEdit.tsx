import { useState, useMemo, useEffect } from 'react'
import { Paintbrush, Check, RotateCcw } from 'lucide-react'
import type { Full } from '../types'
import { send, pathFor } from '../api'
import { notify, describe } from '../state'
import {
  findText,
  mockup,
  patchCode,
  type Range,
  type Selection,
  type VisualDraft,
  type Style,
} from './selection'

type Props = {
  locked: boolean
  project: Full
  node: Selection
  setDraft: (d?: VisualDraft) => void
  applied: () => Promise<void>
}
export function QuickEdit({ project, node, setDraft, applied, locked }: Props) {
  const [values, set] = useState<Style>(node),
    [found, range] = useState<Range>(),
    [busy, lock] = useState(false)
  const draft = useMemo(() => mockup(node, values), [node, values])
  const changed = !!draft.css || draft.text != null
  useEffect(() => {
    let live = true
    set(node)
    range(undefined)
    findText(project.payload.jsx, node)
      .then(loc => {
        if (live) range(loc)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [node, project.payload.jsx])
  useEffect(() => {
    setDraft(changed ? draft : undefined)
    return () => setDraft(undefined)
  }, [draft, changed, setDraft])
  const save = async () => {
    lock(true)
    try {
      const code = patchCode(project.payload, draft, found)
      await send(pathFor(project.id) + '/edit', { base: project.current, code, visual: true })
      await applied()
      notify('已保存局部修改，可在版本历史中恢复。')
    } catch (e) {
      notify(describe(e))
    } finally {
      lock(false)
    }
  }
  return (
    <div className="quick-edit">
      <div className="quick-title">
        <Paintbrush size={15} />
        局部修改 <code>{node.tag}</code>
        <div className="grow" />
        <button disabled={!changed || busy} onClick={() => set(node)} aria-label="重置样式">
          <RotateCcw size={15} />
        </button>
        <button
          className="primary"
          disabled={locked || !changed || busy || (!!found && !values.text.trim())}
          onClick={save}
        >
          <Check size={15} />
          应用修改
        </button>
      </div>
      {found ? (
        <input
          className="input"
          aria-label="元素文字"
          maxLength={100}
          value={values.text}
          onChange={e => set({ ...values, text: e.target.value })}
        />
      ) : (
        <small>动态内容、重复文本可在下方描述修改需求。</small>
      )}
      <div className="edit-fields">
        <label>
          文字色
          <input
            aria-label="文字色"
            type="color"
            value={values.color}
            onChange={e => set({ ...values, color: e.target.value })}
          />
        </label>
        <label>
          背景色
          <input
            aria-label="背景色"
            type="color"
            value={values.bg}
            onChange={e => set({ ...values, bg: e.target.value })}
          />
        </label>
        <label>
          字号
          <input
            aria-label="字号"
            type="number"
            min="9"
            max="160"
            value={values.size || ''}
            onChange={e => set({ ...values, size: +e.target.value })}
          />
        </label>
        <label>
          圆角
          <input
            aria-label="圆角"
            type="number"
            min="0"
            max="100"
            value={values.radius}
            onChange={e => set({ ...values, radius: +e.target.value })}
          />
        </label>
      </div>
    </div>
  )
}
