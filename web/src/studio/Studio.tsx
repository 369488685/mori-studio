import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  Database,
  ArrowRight,
  BookText,
  ChevronRight,
  CircleAlert,
  Code2,
  Download,
  FileText,
  History as HistoryIcon,
  Images,
  ListChecks,
  LoaderCircle,
  Maximize,
  Minimize,
  Monitor,
  MousePointer2,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { Back, Brand, IconButton, ProjectName, Wait, Lost, Modal } from '../ui/shared'
import { Share } from '../ui/Share'
import Prompt from '../ui/Prompt'
import { describe, notify, useStore, guardNavigation } from '../state'
import { getProject, run, pathFor, request, send, upload } from '../api'
import { Journal, History, Memory, Exports, Checks } from './Tools'
import { Pictures } from './Pictures'
import { DataPanel } from './DataPanel'
import { QuickEdit } from './QuickEdit'
import type { Selection, VisualDraft } from './selection'
import { Preview, type TestResult } from './Preview'
import type { Full, Step, Task, Reference } from '../types'
import './studio.css'
const Editor = lazy(() => import('./Editor'))
type Sheet = 'pictures' | 'data' | 'history' | 'memory' | 'exports' | 'tests' | 'restore' | ''
export default function Studio({ id }: { id: string }) {
  const [p, setP] = useState<Full>(),
    [bad, fail] = useState('')
  const [page, show] = useState<'preview' | 'source'>('preview')
  const [phone, shrink] = useState(false),
    [full, zoom] = useState(false),
    [fold, collapse] = useState(false),
    [mobileChat, talk] = useState(true)
  const [sheet, open] = useState<Sheet>(''),
    [old, past] = useState(0),
    [dirty, mark] = useState(false)
  const [prompt, text] = useState(''),
    [task, active] = useState<Task>(),
    [steps, setSteps] = useState<Step[]>([])
  const [plan, adjust] = useState<string[]>(),
    [refs, cite] = useState<Reference[]>([]),
    [busy, working] = useState(false),
    [err, error] = useState('')
  const [inspect, select] = useState(false),
    [target, setTarget] = useState<Selection>(),
    [draft, setDraft] = useState<VisualDraft>(),
    [data, state] = useState('')
  const [checks, report] = useState<TestResult[]>([]),
    [problem, issue] = useState(''),
    [seed, reload] = useState(0)
  const scroll = useRef<HTMLDivElement>(null),
    controller = useRef<AbortController | null>(null)
  const runId = useRef(''),
    stopping = useRef(false)
  const { status } = useStore()
  const dataPending = data === '正在保存' || data === '数据未保存'
  const planKey = 'mori:plan:' + id
  function restorePlan(job: string, original: string[]) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(planKey) || 'null')
      if (
        saved?.id === job &&
        Array.isArray(saved.plan) &&
        saved.plan.length === original.length &&
        saved.plan.every((v: unknown) => typeof v === 'string' && v.length <= 300)
      )
        return saved.plan as string[]
    } catch {
      /* Browser storage may be disabled. */
    }
    return original
  }
  function clearPlan() {
    try {
      sessionStorage.removeItem(planKey)
    } catch {
      /* Optional local draft. */
    }
  }
  const replace = (d: Partial<Full>) => setP(curr => (curr ? { ...curr, ...d } : curr))
  const log = (step: Step) => setSteps(prev => [...prev.filter(s => s.key !== step.key), step])
  const focus = () => {
    talk(true)
    collapse(false)
    zoom(false)
    setTimeout(() => document.querySelector<HTMLTextAreaElement>('.mini-prompt textarea')?.focus(), 80)
  }
  const edit = (s: string) => {
    text(s)
    open('')
    focus()
  }
  async function load(n?: number) {
    const next = await getProject(id, n)
    reload(v => v + 1)
    setP(next)
    setTarget(undefined)
    setDraft(undefined)
    past(n && n !== next.current ? n : 0)
    show('preview')
    select(false)
    mark(false)
    open('')
    issue('')
    report([])
    return next
  }
  async function start(t: Task, current = p, follow?: string) {
    if (!current || busy) return
    if (old) {
      notify('请先返回当前版本，或恢复此版本。')
      return
    }
    if (draft) {
      notify('请先应用或重置局部修改。')
      return
    }
    if (dirty) {
      notify('请先保存源码中的修改。')
      return
    }
    if (dataPending) return notify('请先完成应用数据同步，或下载草稿并重新加载。')
    runId.current = follow || ''
    stopping.current = false
    working(true)
    error('')
    active(t)
    text('')
    adjust(undefined)
    setSteps([])
    cite([])
    setTarget(undefined)
    select(false)
    const c = new AbortController()
    controller.current = c
    try {
      let written = false
      await run(
        id,
        current.current,
        t,
        c.signal,
        s => {
          if (s.type === 'start') {
            runId.current = s.id
            if (stopping.current) stop()
          }
          if (s.type === 'step') log(s)
          if (s.type === 'plan') {
            adjust(s.plan)
            cite(s.refs)
          }
          if (s.type === 'done') written = true
        },
        follow,
      )
      if (written) {
        clearPlan()
        await load()
        talk(false)
        active(undefined)
        setSteps([])
        notify('已创建 v' + (current.current + 1) + '，正在验证交互')
      }
    } catch (e) {
      if (c.signal.aborted) return
      const problem = describe(e)
      if (runId.current && !stopping.current) {
        try {
          const latest = await getProject(id)
          if (latest.current > current.current) {
            await load()
            active(undefined)
            setSteps([])
            return
          }
          if (latest.pending?.id === runId.current && latest.pending.status === 'running') {
            await run(
              id,
              current.current,
              t,
              c.signal,
              s => {
                if (s.type === 'step') log(s)
                if (s.type === 'plan') {
                  adjust(s.plan)
                  cite(s.refs)
                }
              },
              runId.current,
            )
            if (!t.only_plan) {
              await load()
              active(undefined)
              setSteps([])
            }
            return
          }
        } catch {
          /* The server retains the outcome for the next visit. */
        }
      }
      error(problem)
      text(t.prompt)
    } finally {
      working(false)
      controller.current = null
    }
  }
  async function stop() {
    stopping.current = true
    if (!runId.current) return
    try {
      await send(pathFor(id) + '/runs/' + runId.current + '/cancel', {})
    } catch (e) {
      notify(describe(e))
    }
  }
  function dismiss(t: Task) {
    clearPlan()
    edit(t.prompt)
    adjust(undefined)
    active(undefined)
    error('')
    if (runId.current)
      request(pathFor(id) + '/runs/' + runId.current, { method: 'DELETE' }).catch(e => notify(describe(e)))
  }
  useEffect(() => {
    let alive = true
    getProject(id)
      .then(project => {
        if (!alive) return
        if (project.kind !== 'app') {
          fail('这是一座小岛，请从作品库进入。')
          return
        }
        setP(project)
        if (project.current) talk(false)
        const first = useStore.getState().first
        if (first?.id === id) {
          useStore.setState({ first: undefined })
          if (!project.current && !project.pending) {
            start(first.task, project)
            return
          }
        }
        const job = project.pending
        if (job) {
          runId.current = job.id
          talk(true)
          if (job.status === 'running') {
            start(job.task, project, job.id)
            return
          }
          active(job.task)
          setSteps(job.steps || [])
          if (job.status === 'plan' && job.outcome) {
            adjust(restorePlan(job.id, job.outcome.plan))
            cite(job.outcome.refs)
          }
          if (job.error) {
            error(job.error)
            text(job.task.prompt)
          }
        }
      })
      .catch(e => fail(describe(e)))
    return () => {
      alive = false
      controller.current?.abort()
    }
  }, [id])
  useEffect(() => {
    const e = scroll.current
    if (e) e.scrollTop = e.scrollHeight
  }, [p?.current, task, steps, plan?.length, err])
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        zoom(false)
        select(false)
      }
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [])
  useEffect(() => {
    if (!dirty && !draft && !dataPending) return
    const unguard = guardNavigation(() =>
      window.confirm(
        dataPending
          ? '应用数据尚未同步。确定离开并放弃尚未保存的更改吗？'
          : '还有未保存的修改，确定放弃并离开吗？',
      ),
    )
    const exit = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', exit)
    return () => {
      unguard()
      window.removeEventListener('beforeunload', exit)
    }
  }, [dirty, draft, dataPending])
  useEffect(() => {
    if (!plan || !runId.current) return
    try {
      sessionStorage.setItem(planKey, JSON.stringify({ id: runId.current, plan }))
    } catch {
      /* Optional local draft. */
    }
  }, [plan, planKey])
  if (bad) return <Lost message={bad} />
  if (!p) return <Wait />
  function history(n: number) {
    if (busy || dirty || draft || dataPending) return notify('请先等生成完成并保存当前修改。')
    if (n === (old || p?.current)) {
      open('')
      show('preview')
      talk(false)
      return
    }
    load(n)
      .then(() => talk(false))
      .catch(e => notify(describe(e)))
  }
  async function attach(file: File) {
    if (!p) return
    try {
      const d = await upload(id, file)
      setP(curr => (curr ? { ...curr, documents: [...curr.documents, d] } : curr))
      notify('已加入参考资料')
    } catch (e) {
      notify(describe(e))
    }
  }
  const possible = !!p.payload,
    close = () => open('')
  const failed = checks.some(c => c.ok === false),
    done = checks.filter(c => c.ok).length
  const latestEngine = p.versions.find(v => ['local', '生成回放', status.model].includes(v.origin))?.origin
  const startCloud = !!status.model && (task?.cloud ?? (!latestEngine || latestEngine === status.model))
  return (
    <div
      className={
        'studio ' + (full ? 'theater ' : '') + (fold ? 'fold ' : '') + (mobileChat ? 'chatting' : 'showing')
      }
    >
      <header className="studio-head">
        <Back />
        <Brand mini />
        <span className="rule-line" />
        <ProjectName p={p} onSave={title => replace({ title })} />
        <span className="save-label">{busy ? '正在创作' : p.current ? '已保存 · v' + p.current : '草稿'}</span>
        <div className="grow" />
        <button
          className="head-tool picture-tool"
          aria-label="图片素材"
          onClick={() => open('pictures')}
          disabled={!possible || !!old || busy || dirty || !!draft || dataPending}
        >
          <Images size={17} />
          <span>图片</span>
        </button>
        <button className="head-tool" aria-label="项目记忆" onClick={() => open('memory')}>
          <BookText size={17} />
          <span>项目记忆</span>
          {p.documents.length > 0 && <b>{p.documents.length}</b>}
        </button>
        <button
          className="head-tool"
          aria-label="版本历史"
          onClick={() => open('history')}
          disabled={!possible}
        >
          <HistoryIcon size={17} />
          <span>版本历史</span>
        </button>
        <Share id={p.id} n={old || p.current} disabled={busy || dirty || !!draft} />
        <button
          className="primary"
          disabled={!possible || busy || dirty || !!draft}
          onClick={() => open('exports')}
        >
          <Download size={16} />
          导出
        </button>
      </header>
      <div className="mobile-tabs">
        <button onClick={() => talk(true)} data-on={mobileChat}>
          对话
        </button>
        <button onClick={() => talk(false)} data-on={!mobileChat}>
          作品
        </button>
      </div>
      <div className="work-grid">
        <aside className="comm">
          <div className="rail-head">
            <div className="agent-dot">
              <img src="./mori.svg" alt="" />
            </div>
            <strong>Mori 助手</strong>
            <div className="grow" />
            <IconButton label="收起对话" onClick={() => collapse(true)}>
              <PanelLeftClose size={17} />
            </IconButton>
          </div>
          <div className="scroll-chat" ref={scroll}>
            {!p.current && !task && (
              <div className="begin-chat">
                <img src="./mori.svg" alt="" />
                <b>我们一起做点什么？</b>
                <p>你可以描述想法，也可以先上传一份资料。我会把计划、代码和检查结果留在这里。</p>
                <button
                  className="secondary"
                  onClick={() => edit('给我做一个咖啡点单应用，燕麦拿铁 25 元，支持加减数量。')}
                >
                  试试咖啡点单 <ArrowRight size={14} />
                </button>
              </div>
            )}
            {[...p.versions].reverse().map(v => (
              <div key={v.n} className="exchange">
                <div className="user-bubble">{v.message}</div>
                <div className="bot-line">
                  <img src="./mori.svg" alt="" />
                  <strong>Mori</strong>
                  <span>
                    {v.origin === 'local'
                      ? '本地创作'
                      : v.origin === 'edit'
                        ? '手动编辑'
                        : v.origin === 'restore'
                          ? '历史恢复'
                          : v.origin === 'copy'
                            ? '副本'
                            : v.origin}
                  </span>
                </div>
                {v.steps.length > 0 && (
                  <details className="process" open={v.n === 1 && p.current === 1}>
                    <summary>
                      <ChevronRight size={14} />
                      {v.steps.filter(s => s.done).length} 个步骤已完成
                    </summary>
                    <Journal steps={v.steps} />
                  </details>
                )}
                <p className="reply">{v.summary}</p>
                <button
                  className={'v-chip ' + ((old || p.current) === v.n ? 'live' : '')}
                  onClick={() => history(v.n)}
                >
                  <Code2 size={18} />
                  <strong>版本 {v.n}</strong>
                  <span>{v.n === p.current ? '当前版本' : '预览此版本'}</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            ))}
            {task && (
              <div className="exchange">
                <div className="user-bubble">{task.prompt}</div>
                <div className="bot-line">
                  <img src="./mori.svg" alt="" />
                  <strong>Mori</strong>
                  <span>{busy ? '正在处理 · 可以离开页面' : plan ? '计划待确认' : '任务结束'}</span>
                </div>
                <Journal steps={steps.filter(s => !plan || s.key !== 'plan')} />
                {plan && (
                  <div className="plan">
                    <h3>
                      <ListChecks size={17} />
                      确认开发计划
                    </h3>
                    {plan.map((line, i) => (
                      <label key={i}>
                        <span>{i + 1}</span>
                        <textarea
                          rows={2}
                          value={line}
                          onChange={e => adjust(plan.map((x, j) => (j === i ? e.target.value : x)))}
                          maxLength={300}
                        />
                      </label>
                    ))}
                    {refs.map((r, i) => (
                      <small key={i}>
                        [{i + 1}] {r.name} · {r.place}
                      </small>
                    ))}
                    <button
                      className="primary"
                      disabled={busy || !plan.every(x => x.trim())}
                      onClick={() => start({ ...task, approved: plan, only_plan: false })}
                    >
                      按此计划构建
                      <ArrowRight size={16} />
                    </button>
                    <button className="secondary" onClick={() => dismiss(task)}>
                      改写需求
                    </button>
                  </div>
                )}
                {err && (
                  <div role="alert" className="alert">
                    {err}
                    <button onClick={() => start(task)}>重新尝试</button>
                    <button onClick={() => dismiss(task)}>改写需求</button>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="chat-input">
            {p.documents.length > 0 && (
              <button className="doc-tip" onClick={() => open('memory')}>
                <FileText size={13} />
                {p.documents.length} 份项目资料
              </button>
            )}
            {target && !dirty && !old && !busy && (
              <QuickEdit
                project={p}
                node={target}
                setDraft={setDraft}
                locked={dataPending}
                applied={async () => {
                  await load()
                  talk(false)
                }}
              />
            )}
            <Prompt
              value={prompt}
              set={text}
              startCloud={startCloud}
              docs={!!p.documents.length}
              submit={t => start(t)}
              onFile={attach}
              busy={busy}
              stop={stop}
              target={target?.hint}
              clearTarget={() => setTarget(undefined)}
              placeholder={target ? '这个元素要怎么改？' : possible ? '继续修改你的应用…' : '描述你想做的应用…'}
            />
          </div>
        </aside>
        <section className="desk">
          <div className="deskbar">
            {fold && !full && (
              <IconButton label="展开对话" onClick={() => collapse(false)}>
                <PanelLeftOpen size={18} />
              </IconButton>
            )}
            <div className="segment">
              <button data-on={page === 'preview'} onClick={() => show('preview')}>
                <Monitor size={15} />
                预览
              </button>
              <button
                disabled={!possible}
                data-on={page === 'source'}
                onClick={() => {
                  if (draft) return notify('请先应用或重置局部修改。')
                  setTarget(undefined)
                  select(false)
                  show('source')
                }}
              >
                <Code2 size={16} />
                代码{dirty ? ' •' : ''}
              </button>
              <button
                aria-label="应用数据"
                title="应用数据"
                disabled={!possible || !!old || busy || dataPending || !!draft || dirty}
                onClick={() => open('data')}
              >
                <Database size={15} />
                <span>数据</span>
              </button>
            </div>
            <div className="grow" />
            {page === 'preview' && (
              <>
                <IconButton
                  label="选中元素修改"
                  disabled={!possible || !!old || busy || dirty || !!draft || dataPending}
                  className={inspect ? 'active-tool' : ''}
                  onClick={() => {
                    setTarget(undefined)
                    select(!inspect)
                  }}
                >
                  <MousePointer2 size={18} />
                </IconButton>
                <span className="rule-line" />
                <IconButton
                  label={phone ? '切换电脑' : '切换手机'}
                  disabled={!possible}
                  className={phone ? 'active-tool' : ''}
                  onClick={() => shrink(!phone)}
                >
                  {phone ? <Monitor size={18} /> : <Smartphone size={17} />}
                </IconButton>
                <IconButton
                  label="重新加载"
                  disabled={!possible || !!draft || data === '正在保存'}
                  onClick={() => {
                    if (
                      data === '数据未保存' &&
                      !window.confirm('重新加载会丢弃未同步的更改。已下载草稿或确定放弃吗？')
                    )
                      return
                    setTarget(undefined)
                    reload(v => v + 1)
                  }}
                >
                  <RotateCw size={17} />
                </IconButton>
              </>
            )}
            <IconButton label={full ? '退出全屏' : '全屏预览'} onClick={() => zoom(!full)}>
              {full ? <Minimize size={17} /> : <Maximize size={17} />}
            </IconButton>
          </div>
          {old !== 0 && (
            <div className="previous">
              <span>正在试用 v{old}</span>
              <button onClick={() => history(p.current)}>回到最新</button>
              <button onClick={() => open('restore')}>恢复版本</button>
            </div>
          )}
          {inspect && (
            <div className="previous">
              直接点击预览中的元素，再描述修改要求<button onClick={() => select(false)}>取消</button>
            </div>
          )}
          {possible ? (
            <>
              <div className={'surface ' + (phone ? 'narrow ' : '') + (page !== 'preview' ? 'conceal' : '')}>
                <Preview
                  key={(old || p.current) + '-' + seed}
                  project={p}
                  readOnly={!!old}
                  inspect={inspect}
                  draft={draft}
                  state={state}
                  report={report}
                  problem={issue}
                  pick={s => {
                    setTarget(s)
                    select(false)
                    focus()
                  }}
                />
                {problem && (
                  <div className="runtime-issue">
                    <CircleAlert />
                    <span>{problem}</span>
                    <button
                      className="secondary"
                      onClick={() => edit('运行预览时出现以下问题，请修复。' + problem)}
                    >
                      修复
                    </button>
                  </div>
                )}
              </div>
              {(page === 'source' || dirty) && (
                <div className={'editor-wrap ' + (page !== 'source' ? 'conceal' : '')}>
                  <Suspense fallback={<LoaderCircle className="spin" />}>
                    <Editor
                      key={old || p.current}
                      p={p}
                      applied={() => load().catch(e => notify(describe(e)))}
                      locked={!!old || busy || dataPending}
                      dirty={mark}
                    />
                  </Suspense>
                </div>
              )}
              <div className="deskfoot">
                <span className="data-report">{data}</span>
                <button className={failed ? 'red-check' : ''} onClick={() => open('tests')}>
                  <ShieldCheck size={15} />
                  运行验收 {done}/{checks.length}
                  <ChevronRight size={13} />
                </button>
              </div>
            </>
          ) : (
            <div className="blank">
              <div className={'waiting ' + (busy ? 'pulsing' : '')}>
                <img alt="" src="./mori.svg" />
              </div>
              <h2>
                {busy
                  ? '正在把想法变成应用'
                  : plan
                    ? '等你确认计划'
                    : err
                      ? '这次没有构建成功'
                      : '预览会出现在这里'}
              </h2>
              <p>
                {busy
                  ? steps.at(-1)?.detail || '正在连接工作台…'
                  : plan
                    ? '回到对话中调整或确认开发步骤。'
                    : err
                      ? '可以修改需求再试一次。'
                      : '告诉 Mori 你想做什么，或者先从计划开始。'}
              </p>
              {busy && (
                <div className="progress-track">
                  <div />
                </div>
              )}
            </div>
          )}
        </section>
      </div>
      {sheet === 'pictures' && <Pictures project={p} done={() => load()} close={close} />}
      {sheet === 'history' && <History p={p} pick={history} close={close} />}
      {sheet === 'memory' && <Memory p={p} close={close} replace={replace} />}
      {sheet === 'exports' && <Exports p={p} close={close} />}
      {sheet === 'data' && (
        <DataPanel
          project={p}
          close={close}
          updated={() => {
            reload(v => v + 1)
            show('preview')
            close()
          }}
        />
      )}
      {sheet === 'tests' && (
        <Checks
          checks={checks}
          close={close}
          retry={() => {
            if (dataPending || draft) return notify('先保存数据和局部修改，再重新验收。')
            reload(v => v + 1)
            close()
          }}
          fix={edit}
        />
      )}
      {sheet === 'restore' && (
        <Modal title={'恢复到 v' + old + '？'} close={close}>
          <p className="hint">将以这一版的代码创建 v{p.current + 1}，保留所有历史和现有业务数据。</p>
          <div className="modal-buttons">
            <button className="secondary" onClick={close}>
              取消
            </button>
            <button
              className="primary"
              onClick={async () => {
                try {
                  await send(pathFor(id) + '/versions/' + old + '/restore', { base: p.current })
                  await load()
                  notify('新版本已保存')
                } catch (e) {
                  notify(describe(e))
                }
              }}
            >
              确认恢复
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
