import { useState } from 'react'
import { Search } from 'lucide-react'
import { pathFor, send } from '../api'
import { describe } from '../state'
import type { Reference } from '../types'

type Match = Reference & { text: string }
function Snippet({ text, keyword }: { text: string; keyword: string }) {
  const at = text.toLowerCase().indexOf(keyword.toLowerCase())
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + keyword.length)}</mark>
      {text.slice(at + keyword.length)}
    </>
  )
}
export default function FindSources({ project }: { project: string }) {
  const [draft, type] = useState(''),
    [query, search] = useState(''),
    [waiting, wait] = useState(false)
  const [matches, apply] = useState<Match[]>(),
    [error, fail] = useState('')
  async function run() {
    const text = draft.trim()
    if (!text || waiting) return
    wait(true)
    fail('')
    search(text)
    apply(undefined)
    try {
      const results = await send<Match[]>(pathFor(project) + '/search', { text })
      apply(results)
    } catch (e) {
      fail(describe(e))
    } finally {
      wait(false)
    }
  }
  return (
    <div className="doc-search">
      <form
        onSubmit={e => {
          e.preventDefault()
          run()
        }}
      >
        <input
          className="input"
          aria-label="检索本项目资料"
          value={draft}
          maxLength={300}
          onChange={e => type(e.target.value)}
          placeholder="输入关键词，核对原文…"
        />
        <button className="secondary" type="submit" disabled={!draft.trim() || waiting}>
          <Search size={15} />
          {waiting ? '查找中' : '本地检索'}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {matches && (
        <div className="source-matches">
          {!matches.length ? (
            <p className="hint">没有找到相关片段，试试原文中的词。</p>
          ) : (
            matches.map((item, i) => (
              <details key={query + i} open={!i}>
                <summary>
                  [{i + 1}] {item.name} · {item.place}
                </summary>
                <p>
                  <Snippet text={item.text} keyword={query} />
                </p>
              </details>
            ))
          )}
        </div>
      )}
    </div>
  )
}
