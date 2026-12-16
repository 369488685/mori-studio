import { useState, useEffect } from 'react'
import { Copy, Link2, ExternalLink, Link2Off, Share2 } from 'lucide-react'
import { pathFor, request, send } from '../api'
import { describe, notify } from '../state'
import { Modal } from './shared'
type Sharing = { token: string; n: number; title: string }
export function Share({
  id,
  n,
  disabled,
  world = false,
}: {
  id: string
  n: number
  world?: boolean
  disabled?: boolean
}) {
  if (import.meta.env.MODE === 'pages') return null
  const [open, toggle] = useState(false)
  const [value, change] = useState<Sharing | null>(null)
  const [busy, set] = useState(false)
  const path = pathFor(id) + '/share'
  async function load(mode: 'get' | 'create' | 'revoke') {
    set(true)
    try {
      if (mode === 'create') change(await send<Sharing>(path, { n }))
      else if (mode === 'revoke') {
        await request(path, { method: 'DELETE' })
        change(null)
        notify('链接已撤回')
      } else change(await request<Sharing | null>(path))
    } catch (e) {
      notify(describe(e))
    } finally {
      set(false)
    }
  }
  useEffect(() => {
    if (open) load('get')
  }, [open, id])
  const url = location.origin + location.pathname + '#/view/' + value?.token
  return (
    <>
      <button
        className={world ? 'world-share' : 'head-tool'}
        aria-label="分享作品"
        disabled={disabled || !n}
        onClick={() => toggle(true)}
      >
        <Share2 size={17} />
        <span>分享</span>
      </button>
      {open && (
        <Modal title="分享一份可玩的作品" close={() => toggle(false)}>
          <p className="hint">
            {world
              ? '请和家长一起检查作品名、故事、原画和所有角色。此版本包含故事与小岛里的素材，避免出现个人信息。'
              : '请先检查源码、图片素材、示例数据与导入表格中是否有隐私信息。'}
            持有链接的人可查看此版本、保存副本并继续创作。实时业务数据、项目记忆和对话记录不会随链接开放。
          </p>
          {value && (
            <div className="share-address">
              <label>
                正在分享 · v{value.n}　{value.title}
              </label>
              <div>
                <input
                  aria-label="作品链接"
                  className="input"
                  readOnly
                  value={url}
                  onClick={e => e.currentTarget.select()}
                />
                <a className="secondary" href={url} target="_blank" rel="noreferrer" aria-label="打开分享">
                  <ExternalLink size={16} />
                </a>
              </div>
              {['127.0.0.1', 'localhost'].includes(location.hostname) && (
                <p className="hint">本地服务仅供这台电脑访问，可换一个浏览器打开。</p>
              )}
            </div>
          )}
          <div className="modal-buttons">
            {value && (
              <button className="secondary" disabled={busy} onClick={() => load('revoke')}>
                <Link2Off size={15} />
                撤回链接
              </button>
            )}
            {value && (
              <button
                className="primary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url)
                    notify('已复制作品链接')
                  } catch {
                    notify('请选择链接并手动复制。')
                  }
                }}
              >
                <Copy size={15} />
                复制链接
              </button>
            )}
            {!value && (
              <button className="primary" disabled={busy} onClick={() => load('create')}>
                <Link2 size={16} />为 v{n} 创建链接
              </button>
            )}
          </div>
          {value && n !== value.n && (
            <button className="secondary replace-link" disabled={busy} onClick={() => load('create')}>
              撤回旧链接并分享 v{n}
            </button>
          )}
        </Modal>
      )}
    </>
  )
}
