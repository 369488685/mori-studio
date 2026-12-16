import { useState, useRef } from 'react'
import { request, upload, pathFor, updateInfo } from '../api'
import type { Full, Info, Version, Step, Doc } from '../types'
import { Modal, IconButton } from '../ui/shared'
import {
  FileText,
  Paperclip,
  X,
  Download,
  RotateCcw,
  LoaderCircle,
  ChevronRight,
  CircleCheck,
  CircleX,
  FileArchive,
  Monitor,
  Database,
  Sparkles,
} from 'lucide-react'
import { notify, describe, download } from '../state'
import { accept } from '../ui/Prompt'
import type { TestResult } from './Preview'
import './data.css'
import FindSources from './FindSources'
import { Compare } from './Compare'
import { htmlApp, exportZip } from './document'

export function Journal({ steps }: { steps: Step[] }) {
  return (
    <div className="journey">
      {steps
        .filter(s => s.key !== 'sources')
        .map(s => (
          <details
            key={s.key}
            open={
              !s.done ||
              s.key === 'plan' ||
              (s.key === 'research' && s.detail.includes('[1]')) ||
              s.key === 'review'
            }
          >
            <summary>
              {s.done ? <CircleCheck size={15} /> : <LoaderCircle className="spin" size={15} />}
              {s.title}
              <ChevronRight size={13} />
            </summary>
            <div>
              {s.detail.split(' · ').map((d, i) => (
                <p key={i}>{d}</p>
              ))}
            </div>
          </details>
        ))}
      {steps
        .find(s => s.key === 'sources')
        ?.refs?.map((r, i) => (
          <small key={i}>
            <FileText size={12} />[{i + 1}] {r.name} · {r.place}
          </small>
        ))}
    </div>
  )
}
export function History({
  p,
  pick,
  close,
}: {
  p: { id: string; versions: Version[]; kind: Info['kind'] }
  pick: (n: number) => void
  close: () => void
}) {
  const [compare, choose] = useState(false)
  return (
    <Modal
      title={p.kind === 'world' ? '时光机 · 以前的作品' : '版本历史'}
      close={close}
      cls={compare ? 'diff-modal' : 'history-box'}
    >
      {p.kind === 'app' && p.versions.length > 1 && (
        <div className="db-tabs history-tabs">
          <button data-on={!compare} onClick={() => choose(false)}>
            版本列表
          </button>
          <button data-on={compare} onClick={() => choose(true)}>
            比较源码
          </button>
        </div>
      )}
      {compare ? (
        <Compare id={p.id} versions={p.versions} />
      ) : (
        <>
          <p className="hint">
            {p.kind === 'world'
              ? '先预览以前的作品。恢复后，两个版本都会留在时光机里。'
              : '可预览并恢复任意存档。恢复会创建新版本，应用的业务数据保持不变。'}
          </p>
          <div className="history-list">
            {p.versions.map((v, i) => (
              <button key={v.n} onClick={() => pick(v.n)}>
                <div className="v-mark">v{v.n}</div>
                <div>
                  <strong>{v.message.slice(0, 76)}</strong>
                  <small>
                    {new Date(v.created).toLocaleString('zh-CN')} {i === 0 ? ' · 当前版本' : ''}
                  </small>
                </div>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
        </>
      )}
    </Modal>
  )
}
export function Memory({
  p,
  replace,
  close,
}: {
  p: Full
  replace: (d: Partial<Full>) => void
  close: () => void
}) {
  const [text, edit] = useState(p.memory),
    [busy, setBusy] = useState(false)
  const ref = useRef<HTMLInputElement>(null)
  async function remove(d: Doc) {
    try {
      await request(pathFor(p.id) + '/docs/' + d.id, { method: 'DELETE' })
      replace({ documents: p.documents.filter(a => a !== d) })
    } catch (e) {
      notify(describe(e))
    }
  }
  async function add(f?: File) {
    if (!f) return
    setBusy(true)
    try {
      const doc = await upload(p.id, f)
      replace({ documents: [...p.documents, doc] })
    } catch (e) {
      notify(describe(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal title="项目记忆与资料" close={close}>
      <div className="flow">
        <label className="setting-title">始终记住</label>
        <textarea
          className="input"
          placeholder="例如，始终使用人民币，保留已有的购物车功能。"
          value={text}
          onChange={e => edit(e.target.value)}
          maxLength={3000}
          rows={4}
        />
        <div className="setting-title">参考资料　{p.documents.length} / 6</div>
        {p.documents.map(d => (
          <div className="doc-row" key={d.id}>
            <FileText size={18} />
            <span>{d.name}</span>
            <small>{d.size} 字</small>
            <IconButton label="移除资料" onClick={() => remove(d)}>
              <X size={15} />
            </IconButton>
          </div>
        ))}
        <input
          hidden
          type="file"
          ref={ref}
          accept={accept}
          onChange={e => {
            add(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <button
          disabled={busy || p.documents.length >= 6}
          className="secondary"
          onClick={() => ref.current?.click()}
        >
          <Paperclip size={16} />
          添加文档或表格
        </button>
        {p.documents.length > 0 && <FindSources project={p.id} key={p.documents.map(d => d.id).join('-')} />}
        <p className="hint">
          {import.meta.env.MODE === 'pages' ? (
            '可导入 CSV、JSON、TXT 和 Markdown。单份最多 3 MB，读取前 6 万字，内容仅保存在这个浏览器。请使用虚构数据。'
          ) : (
            <>
              单份最多 3 MB，提取前 6 万字。PDF 取前 25 页，Excel 读取当前工作表前 501
              行。资料变动即时保存。本地检索不联网。云端创作会发送需求、记忆、已有源码和初始值，开启引用时还会发送资料片段。请勿使用敏感信息。
            </>
          )}
        </p>
      </div>
      <div className="modal-buttons">
        <button
          className="primary"
          onClick={async () => {
            try {
              await updateInfo(p.id, { memory: text })
              replace({ memory: text })
              close()
              notify('已保存项目记忆')
            } catch (e) {
              notify(describe(e))
            }
          }}
        >
          保存记忆
        </button>
      </div>
    </Modal>
  )
}
export function Exports({ p, close }: { p: Full; close: () => void }) {
  return (
    <Modal title="带走你的应用" close={close}>
      <p className="hint">网页和工程包包含示例数据，可能含表格内容。请先核对。实时业务数据需单独导出。</p>
      <div className="outputs">
        <button
          onClick={() => {
            download(p.title + '.html', new Blob([htmlApp(p)], { type: 'text/html' }))
            close()
          }}
        >
          <Monitor />
          <div>
            <b>可运行网页</b>
            <p>单个 HTML 文件，双击打开，数据留在浏览器。</p>
          </div>
          <Download size={17} />
        </button>
        <button
          onClick={async () => {
            await exportZip(p)
            close()
          }}
        >
          <FileArchive />
          <div>
            <b>全栈项目 ZIP</b>
            <p>React 源码、FastAPI 入口、SQLite 数据层和运行说明。</p>
          </div>
          <Download size={17} />
        </button>
        <button
          onClick={async () => {
            try {
              const data = await request(pathFor(p.id) + '/data')
              download(
                p.title + '-数据.json',
                new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
              )
              close()
            } catch (e) {
              notify(describe(e))
            }
          }}
        >
          <Database />
          <div>
            <b>单独导出业务数据</b>
            <p>当前实时数据的 JSON 备份，请妥善保管。</p>
          </div>
          <Download size={17} />
        </button>
      </div>
    </Modal>
  )
}
export function Checks({
  checks,
  close,
  retry,
  fix,
}: {
  checks: TestResult[]
  close: () => void
  retry: () => void
  fix: (s: string) => void
}) {
  const failed = checks.filter(c => c.ok === false)
  return (
    <Modal title="运行验收" close={close}>
      <p className="hint">在隔离预览中检查首屏。每个交互用例都从初始数据重新开始，不影响你的应用数据。</p>
      <div className="results">
        {checks.map((c, i) => (
          <div key={i}>
            {c.ok === true ? (
              <CircleCheck size={18} color="#18a475" />
            ) : c.ok === false ? (
              <CircleX size={18} color="#d95838" />
            ) : (
              <LoaderCircle className="spin" size={18} />
            )}
            <div>
              {c.title}
              {c.path && <small className="test-path">{c.path}</small>}
              {c.why && <small>{c.why}</small>}
            </div>
          </div>
        ))}
      </div>
      <div className="modal-buttons">
        <button className="secondary" onClick={retry}>
          <RotateCcw size={16} />
          再测一次
        </button>
        {failed.length > 0 && (
          <button
            className="primary"
            onClick={() =>
              fix('请修复以下验收问题并保留其他功能。\n' + failed.map(x => x.title + ' · ' + x.why).join('\n'))
            }
          >
            <Sparkles size={16} />
            带到对话
          </button>
        )}
      </div>
    </Modal>
  )
}
