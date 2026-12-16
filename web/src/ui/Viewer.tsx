import { useState, useEffect, useMemo, useRef } from 'react'
import { Files } from 'lucide-react'
import { request, send } from '../api'
import { describe, go, notify } from '../state'
import { Brand, Wait, Lost } from './shared'
import { Play } from '../world/Play'
import type { WorldData } from '../world/engine'
import type { Artifact, Info } from '../types'
import { buildFrame } from '../studio/document'

type PublicVersion = { n: number; title: string } & (
  | { kind: 'world'; payload: WorldData }
  | { kind: 'app'; payload: Artifact }
)
function ReadApp({ artifact }: { artifact: Artifact }) {
  const html = useMemo(() => buildFrame(artifact, artifact.initial), [artifact])
  const box = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    const handle = (e: MessageEvent) => {
      if (!box.current || e.source !== box.current.contentWindow || !e.data?.mori) return
      const { kind, id, amounts } = e.data
      if (kind === 'problem') notify('此作品暂时无法运行')
      if (kind === 'quote' && Array.isArray(amounts) && amounts.length <= 500) {
        const total = amounts.reduce((a: number, b: unknown) => a + (typeof b === 'number' ? b : 0), 0)
        const discount = total >= artifact.pricing.minimum ? Math.min(total, artifact.pricing.reduction) : 0
        box.current.contentWindow?.postMessage(
          { mori: true, kind: 'receipt', id, result: { total, discount, due: total - discount } },
          '*',
        )
      }
    }
    window.addEventListener('message', handle)
    return () => window.removeEventListener('message', handle)
  }, [artifact])
  return (
    <iframe
      ref={box}
      sandbox="allow-scripts allow-forms"
      title="分享预览"
      referrerPolicy="no-referrer"
      srcDoc={html}
    />
  )
}
export default function Viewer({ token }: { token: string }) {
  const [p, set] = useState<PublicVersion>(),
    [err, fail] = useState(''),
    [busy, save] = useState(false)
  const base = '/view/' + token
  useEffect(() => {
    request<PublicVersion>(base)
      .then(set)
      .catch(e => fail(describe(e)))
  }, [token])
  if (err) return <Lost message={err} />
  if (!p) return <Wait text="正在打开作品" />
  const remix = async () => {
    save(true)
    try {
      const item = await send<Info>(base + '/copy', {})
      go(item.kind + '/' + item.id)
    } catch (e) {
      notify(describe(e))
    } finally {
      save(false)
    }
  }
  return (
    <section className="visitor">
      <header>
        <Brand mini />
        <b>{p.title}</b>
        <small>v{p.n} · 试用不会修改原作</small>
        <div className="grow" />
        <button className="primary" disabled={busy} onClick={remix}>
          <Files size={16} />
          复制并再创作
        </button>
      </header>
      {p.kind === 'world' ? (
        <Play title={p.title} world={p.payload} embedded />
      ) : (
        <ReadApp artifact={p.payload} />
      )}
    </section>
  )
}
