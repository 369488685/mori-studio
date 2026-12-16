import { useRef, useState, useEffect } from 'react'
import {
  Plus,
  ChevronDown,
  Hammer,
  ListChecks,
  Check,
  ArrowUp,
  CircleStop,
  FileText,
  X,
  Cpu,
  Sparkles,
  MousePointer2,
  UsersRound,
  BookOpenCheck,
  Settings2,
} from 'lucide-react'
import { Speech, IconButton } from './shared'
import { notify, useStore } from '../state'
import type { Task } from '../types'
type PromptProps = {
  value: string
  set: (s: string) => void
  submit: (task: Task, file?: File) => void
  busy?: boolean
  stop?: () => void
  home?: boolean
  onFile?: (f: File) => void
  target?: string
  clearTarget?: () => void
  placeholder?: string
  startCloud?: boolean
  docs?: boolean
}
export const accept =
  import.meta.env.MODE === 'pages' ? '.csv,.txt,.md,.json' : '.pdf,.csv,.xlsx,.txt,.md,.json'
export default function Prompt({
  value,
  set,
  submit,
  busy,
  stop,
  home,
  onFile,
  target,
  clearTarget,
  placeholder,
  startCloud,
  docs,
}: PromptProps) {
  const { status, ready, offline } = useStore()
  const [file, setFile] = useState<File>()
  const [mode, select] = useState<'plan' | 'engine' | null>(null)
  const [cloud, online] = useState(startCloud ?? !!status.model)
  const [plan, planFirst] = useState(false)
  const [team, collaborate] = useState(false),
    [study, research] = useState(false),
    [include, useDocs] = useState(true)
  const hasDocs = !!(file || docs || status.retrieval === 'RAGFlow')
  const [dragging, drag] = useState(false)
  const form = useRef<HTMLDivElement>(null),
    upload = useRef<HTMLInputElement>(null),
    text = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    online(startCloud ?? !!status.model)
  }, [status.model, startCloud])
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!form.current?.contains(e.target as Node)) select(null)
    }
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [])
  function add(f?: File) {
    if (!f) return
    if (f.size > 3000000) {
      notify('请上传不超过 3 MB 的文件')
      return
    }
    if (!accept.split(',').some(s => f.name.toLowerCase().endsWith(s))) {
      notify(
        import.meta.env.MODE === 'pages'
          ? '浏览器版支持 CSV、JSON、TXT、Markdown'
          : '支持文档、CSV、XLSX 和文字型 PDF',
      )
      return
    }
    if (onFile) onFile(f)
    else {
      setFile(f)
      if (/\.(csv|xlsx)$/i.test(f.name) && !value.trim()) {
        set('根据上传的表格生成数据看板，支持筛选和汇总。')
        online(false)
      }
    }
  }
  function send() {
    if (!value.trim()) {
      text.current?.focus()
      notify('先说说你想做什么吧')
      return
    }
    if (busy || !ready || offline) return
    const msg = value.trim() + (target ? '\n只调整预览中的这个元素：' + target : '')
    submit(
      {
        prompt: msg,
        cloud,
        only_plan: plan,
        team,
        research: study && include && hasDocs,
        include_docs: include,
      },
      file,
    )
    select(null)
    planFirst(false)
  }
  return (
    <div
      ref={form}
      onDragOver={e => {
        e.preventDefault()
        drag(true)
      }}
      onDragLeave={() => drag(false)}
      onDrop={e => {
        e.preventDefault()
        drag(false)
        add(e.dataTransfer.files[0])
      }}
      className={'prompt-box ' + (home ? 'home-prompt ' : 'mini-prompt ') + (dragging ? 'dragging' : '')}
    >
      {file && (
        <div className="file-tag">
          <FileText size={15} />
          <span>{file.name}</span>
          <IconButton label="移除附件" onClick={() => setFile(undefined)}>
            <X size={16} />
          </IconButton>
        </div>
      )}
      {target && (
        <div className="file-tag">
          <MousePointer2 size={14} />
          <span>{target}</span>
          <IconButton label="取消元素选择" onClick={clearTarget}>
            <X size={15} />
          </IconButton>
        </div>
      )}
      <textarea
        aria-label={home ? '描述你的想法' : '输入修改需求'}
        ref={text}
        maxLength={4400}
        placeholder={placeholder || (home ? '描述你想做的应用、网站或小游戏…' : '继续描述你想改的地方…')}
        value={value}
        onChange={e => set(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Escape') select(null)
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            send()
          }
        }}
      />
      {(team || (study && hasDocs) || (hasDocs && !include)) && (
        <div className="mode-flags">
          {team && (
            <button onClick={() => collaborate(false)}>
              团队协作 <X size={11} />
            </button>
          )}
          {study && hasDocs && include && (
            <button onClick={() => research(false)}>
              资料研究 <X size={11} />
            </button>
          )}
          {!include && hasDocs && (
            <button onClick={() => useDocs(true)}>
              本轮不引用资料 <X size={11} />
            </button>
          )}
        </div>
      )}
      {cloud && ((hasDocs && include) || team) && (
        <p className="file-meta">
          {hasDocs && include ? '相关资料片段会发送给模型。' : ''}
          {team || (study && hasDocs && include) ? '协作或研究会增加模型调用。' : ''}
        </p>
      )}
      <div className="prompt-actions">
        <input
          type="file"
          accept={accept}
          aria-label="选择参考文件"
          hidden
          ref={upload}
          onChange={e => {
            add(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <IconButton label="添加参考资料" className="attach" onClick={() => upload.current?.click()}>
          <Plus size={19} />
        </IconButton>
        <div className="switcher">
          <button type="button" className="mode-btn" onClick={() => select(mode === 'plan' ? null : 'plan')}>
            {plan ? <ListChecks size={16} /> : <Hammer size={16} />}
            <span>{plan ? '计划' : '构建'}</span>
            <ChevronDown size={13} />
          </button>
          {mode === 'plan' && (
            <div className="popover pop-choice">
              <button
                onClick={() => {
                  planFirst(false)
                  select(null)
                }}
              >
                <Hammer size={17} />
                <span>
                  直接构建<small>规划后立即生成可操作的应用</small>
                </span>
                {!plan && <Check size={16} />}
              </button>
              <button
                onClick={() => {
                  planFirst(true)
                  select(null)
                }}
              >
                <ListChecks size={17} />
                <span>
                  先做计划<small>先审阅并编辑方案，再开始写代码</small>
                </span>
                {plan && <Check size={16} />}
              </button>
              <div className="mode-sep">创作选项</div>
              <button role="switch" aria-checked={team} onClick={() => collaborate(!team)}>
                <UsersRound size={17} />
                <span>
                  团队协作<small>{cloud ? '增加数据设计和独立验收建议' : '本地分析数据结构和验收步骤'}</small>
                </span>
                <i />
              </button>
              <button
                role="switch"
                aria-checked={study}
                disabled={!include || !hasDocs}
                onClick={() => research(!study)}
              >
                <BookOpenCheck size={17} />
                <span>
                  资料研究<small>{hasDocs ? '整理需求，标出引用的原文片段' : '先上传参考资料'}</small>
                </span>
                <i />
              </button>
              {hasDocs && (
                <button role="switch" aria-checked={include} onClick={() => useDocs(!include)}>
                  <Settings2 size={17} />
                  <span>本轮引用资料</span>
                  <i />
                </button>
              )}
            </div>
          )}
        </div>
        <div className="switcher engines">
          <button
            type="button"
            className="mode-btn engine"
            aria-label="选择生成方式"
            onClick={() => select(mode === 'engine' ? null : 'engine')}
          >
            {cloud ? <Sparkles size={15} /> : <Cpu size={15} />}
            <span>{cloud ? status.model : '本地创作'}</span>
            <ChevronDown size={13} />
          </button>
          {mode === 'engine' && (
            <div className="popover pop-choice">
              <button
                disabled={!status.model}
                onClick={() => {
                  online(true)
                  select(null)
                }}
              >
                <Sparkles size={16} />
                <span>
                  {status.model || (import.meta.env.MODE === 'pages' ? '自由生成 · 自托管版' : '未连接大模型')}
                  <small>{status.model ? '根据需求生成和改写 React 应用' : '请在服务端配置模型'}</small>
                </span>
                {cloud && <Check size={16} />}
              </button>
              <button
                onClick={() => {
                  online(false)
                  select(null)
                }}
              >
                <Cpu size={16} />
                <span>
                  本地创作<small>七种应用样板，支持改色和满减</small>
                </span>
                {!cloud && <Check size={16} />}
              </button>
            </div>
          )}
        </div>
        <div className="grow" />
        <Speech accept={v => set(value + v)} />
        {busy && stop ? (
          <IconButton label="停止生成" className="send" onClick={stop}>
            <CircleStop size={22} />
          </IconButton>
        ) : (
          <IconButton
            label={plan ? '生成计划' : home ? '生成应用' : '发送需求'}
            disabled={busy || !ready || offline}
            className="send"
            onClick={send}
          >
            <ArrowUp size={23} strokeWidth={2.5} />
          </IconButton>
        )}
      </div>
    </div>
  )
}
