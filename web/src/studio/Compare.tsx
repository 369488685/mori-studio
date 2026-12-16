import { useState, useEffect } from 'react'
import { ArrowRight, GitCompare } from 'lucide-react'
import { request, pathFor } from '../api'
import { describe } from '../state'
import type { Version } from '../types'
export function Compare({ id, versions }: { id: string; versions: Version[] }) {
  const [a, left] = useState(versions[1].n),
    [b, right] = useState(versions[0].n)
  const [diff, show] = useState<Record<string, string[]>>({}),
    [error, fail] = useState(''),
    [loading, wait] = useState(true)
  useEffect(() => {
    let closed = false
    wait(true)
    fail('')
    request<{ changes: Record<string, string[]> }>(pathFor(id) + '/compare/' + a + '/' + b)
      .then(v => {
        if (!closed) show(v.changes)
      })
      .catch(e => {
        if (!closed) fail(describe(e))
      })
      .finally(() => {
        if (!closed) wait(false)
      })
    return () => {
      closed = true
    }
  }, [id, a, b])
  const versionsList = versions.map(v => (
    <option key={v.n} value={v.n}>
      v{v.n} · {v.message.slice(0, 22)}
    </option>
  ))
  const changes = Object.entries(diff)
  return (
    <div className="diff-shell">
      <div className="choose-diff">
        <GitCompare size={18} />
        <select className="input" aria-label="旧版本" value={a} onChange={e => left(+e.target.value)}>
          {versionsList}
        </select>
        <ArrowRight size={16} />
        <select className="input" aria-label="新版本" value={b} onChange={e => right(+e.target.value)}>
          {versionsList}
        </select>
      </div>
      {loading ? (
        <p>正在比较…</p>
      ) : error ? (
        <p className="alert">{error}</p>
      ) : !changes.length ? (
        <p className="hint">两个版本的源文件相同。</p>
      ) : (
        <div className="file-diffs">
          {changes.map(([key, lines], i) => (
            <details key={key} open={i === 0}>
              <summary>
                {key} <b>+{lines.slice(2).filter(s => s.startsWith('+')).length}</b>{' '}
                <em>−{lines.slice(2).filter(s => s.startsWith('-')).length}</em>
              </summary>
              <pre>
                {lines.slice(2).map((s, j) => (
                  <div
                    key={j}
                    className={
                      s.startsWith('+')
                        ? 'plus'
                        : s.startsWith('-')
                          ? 'minus'
                          : s.startsWith('@@')
                            ? 'location'
                            : ''
                    }
                  >
                    {s || ' '}
                  </div>
                ))}
              </pre>
            </details>
          ))}
        </div>
      )}
    </div>
  )
}
