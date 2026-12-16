import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Plus,
  Clock3,
  FolderOpen,
  CheckCheck,
  Coffee,
  Folder,
  Gamepad2,
  Image,
  Search,
  Sparkles,
  Layers3,
  Shuffle,
  Orbit,
  WandSparkles,
  LayoutGrid,
} from 'lucide-react'
import { Brand, IconButton, Modal } from '../ui/shared'
import Prompt from '../ui/Prompt'
import { go, useStore, describe, notify } from '../state'
import { send } from '../api'
import type { Info } from '../types'
import { templates, GalleryCard, ProjectCard } from './Cards'
import './home.css'

function HomeIsland() {
  const { creating, ready } = useStore()
  return (
    <button
      aria-label="进入小小宇宙"
      className="float-world"
      onClick={() => go('universe')}
      disabled={creating || !ready}
    >
      <svg className="orbit" viewBox="0 0 640 430" fill="none" aria-hidden>
        <path
          d="M92 336 C-42 334 -5 233 83 180 S533 -1 581 86 C621 163 567 201 559 193 C533 171 629 125 640 169"
          stroke="#7996c9"
          strokeWidth="1.55"
          strokeDasharray="5 7"
          strokeLinecap="round"
          opacity=".6"
        />
      </svg>
      <img className="tiny-cloud cloud1" src="./art/puff.webp" alt="" />
      <img className="tiny-cloud cloud2" src="./art/puff.webp" alt="" />
      <img className="tiny-cloud cloud3" src="./art/puff.webp" alt="" />
      <div className="isle-art">
        <img alt="" className="main-isle" src="./art/island.webp" />
        <span className="hero-shadow" />
        <img alt="" className="hero-bunny" src="./art/momo.webp" />
        <img className="float-candy" alt="" src="./art/candy.webp" />
        <img className="float-star fs1" alt="" src="./art/star.webp" />
        <img className="float-star fs2" alt="" src="./art/star.webp" />
        <img className="float-star fs3" alt="" src="./art/star.webp" />
      </div>
      <span className="world-link">
        <span className="orbit-icon">
          <Orbit size={20} strokeWidth={2.2} />
        </span>
        进入小小宇宙 <ArrowUpRight size={17} strokeWidth={2.6} />
      </span>
    </button>
  )
}
export function Guide() {
  const { help, status } = useStore()
  return (
    <Modal title="在 Mori 开始创作" cls="guide" close={() => help(false)}>
      <div className="vision">
        <img src="./art/momo.webp" alt="" />
        <h3>当孩子说「吃到糖就变大」</h3>
        <p>他已经写下了第一个条件判断。让每个孩子在玩耍中，完成一次真正的软件开发。</p>
      </div>
      <div className="guide-item">
        <WandSparkles />
        <div>
          <b>一句话，做一个应用</b>
          <p>
            在创作台描述想法，可附加文档。选择「计划」先改方案，或直接构建。用预览选中页面元素继续修改，代码和历史版本都在工作台。
          </p>
        </div>
      </div>
      <div className="guide-item">
        <Orbit />
        <div>
          <b>画主角，导演自己的故事</b>
          <p>
            进入小小宇宙，画主角，讲一段故事，或从一张空白纸开始。每一幕都能做成动画或小游戏。想让结局不同，就加一条分支。也可以去「法则小岛」试试对照实验。
          </p>
        </div>
      </div>
      <div className="guide-item">
        <Folder />
        <div>
          <b>你的作品保存在这里</b>
          <p>
            {import.meta.env.MODE === 'pages'
              ? '作品只保存在当前浏览器，清除站点数据或换设备前请先导出。分享给朋友可使用离线网页。'
              : '无需注册，作品由这个浏览器的凭证访问。清除 Cookie 或换设备后无法直接找回，请及时导出。'}
            {status.model
              ? '使用云端模型时会发送需求、代码、记忆和相关资料片段。请使用虚构的数据。'
              : '本地创作支持七种应用和故事编排、小岛法则。'}
          </p>
        </div>
      </div>
    </Modal>
  )
}
export function Home({ section }: { section: string }) {
  const { create, creating, projects, help, status, offline, ready, refresh } = useStore()
  const [value, setValue] = useState(''),
    [cycle, setCycle] = useState(0),
    [filter, setFilter] = useState('全部')
  const [account, setAccount] = useState(false),
    [search, setSearch] = useState('')
  const isHome = !section,
    library = section === 'library'
  const examples = [
    { i: 0, label: '咖啡点单页', Icon: Coffee },
    { i: 4, label: '任务清单', Icon: CheckCheck },
    { i: 2, label: '接星星游戏', Icon: Gamepad2 },
    { i: 3, label: '插画作品集', Icon: Image },
    { i: 1, label: '日常账本', Icon: Layers3 },
    { i: 6, label: '数据看板', Icon: LayoutGrid },
  ]
  const mine = projects.filter(p => !p.archived)
  const visible = projects
    .filter(p =>
      filter === '已归档'
        ? p.archived
        : !p.archived && (filter === '全部' || (filter === '小小宇宙' ? p.kind === 'world' : p.kind === 'app')),
    )
    .filter(p => p.title.toLowerCase().includes(search.toLowerCase()))
  const [recent, setRecent] = useState(false)
  const [replay, showReplay] = useState(false),
    [loading, lock] = useState(false)
  async function demo() {
    if (loading) return
    lock(true)
    try {
      const example = await send<Info>('/examples/latte', {})
      go('app/' + example.id)
    } catch (e) {
      notify(describe(e))
    } finally {
      lock(false)
    }
  }
  useEffect(() => {
    window.scrollTo(0, 0)
    if (useStore.getState().ready) refresh()
  }, [refresh])
  return (
    <div className={'landing ' + (isHome ? 'has-hero' : 'subpage')}>
      <header className="site-bar">
        <div className="nav-rail">
          <Brand />
          <nav aria-label="主导航">
            <a href="#/" className={isHome ? 'active' : ''}>
              创作台
            </a>
            <a href="#/library" className={library ? 'active' : ''}>
              灵感库
            </a>
            <a href="#/projects" className={section === 'projects' ? 'active' : ''}>
              我的作品
            </a>
          </nav>
          <div className="grow" />
          <button className="help-entry open-example" aria-label="生成回放" onClick={() => showReplay(true)}>
            <Sparkles size={16} />
            <span>生成回放</span>
          </button>
          <button className="help-entry" aria-label="使用指南" onClick={() => help(true)}>
            <BookOpen size={17} />
            <span>使用指南</span>
          </button>
          <button
            aria-label="访客工作区"
            className="nav-avatar"
            onClick={() => {
              setAccount(true)
              refresh()
            }}
          >
            <img alt="" src="./art/momo.webp" />
          </button>
        </div>
      </header>
      {replay && (
        <Modal title="两轮对话，做好一个点单应用" close={() => showReplay(false)} cls="replay-sheet">
          <div className="latte-shot">
            <img src="./art/coffee.webp" alt="" />
            <div>
              <b>云间咖啡</b>
              <span>gpt-6.3-astra · 生成记录</span>
            </div>
          </div>
          <div className="replay-line">
            <i>1</i>
            <div>
              <b>拿铁 25 元，可以加减数量</b>
              <p>用真实的 React 应用点两杯，检查价格和刷新后的杯数。</p>
            </div>
          </div>
          <div className="replay-line">
            <i>2</i>
            <div>
              <b>再来一个满 50 减 10 的优惠</b>
              <p>第二版的两杯拿铁合计 40 元。打开版本历史可比较两次生成的源码。</p>
            </div>
          </div>
          <p className="hint">
            这是保存的两轮模型输出。打开后将重新编译并创建你的独立副本，不调用模型。
            {import.meta.env.MODE === 'pages' ? '可以直接修改代码和样式。' : '之后可切换到模型继续创作。'}
          </p>
          <div className="modal-buttons">
            <button className="primary" disabled={loading || !ready || offline} onClick={demo}>
              打开两版应用 <ArrowRight size={16} />
            </button>
          </div>
        </Modal>
      )}
      {account && (
        <Modal title="访客工作区" close={() => setAccount(false)}>
          <div className="workspace-overview">
            <img src="./art/momo.webp" alt="" />
            <div>
              <h3>我的创作空间</h3>
              <p>
                已有 {mine.length} 个作品 · {mine.filter(x => x.kind === 'world').length} 个小小宇宙
              </p>
            </div>
          </div>
          <p className="hint">作品与当前浏览器关联。清除站点数据前，请先导出重要作品。</p>
          {import.meta.env.MODE === 'pages' && (
            <p className="hint">
              当前使用本地规则和浏览器存储。自由生成、跨设备分享和外部检索需运行
              <a href="https://github.com/369488685/mori-studio" target="_blank" rel="noreferrer">
                完整源码
              </a>
              并配置服务。
            </p>
          )}
          <div className="details-line">
            <span>生成方式</span>
            <strong>{status.model || '本地创作'}</strong>
          </div>
          {status.usage && (
            <>
              <div className="details-line">
                <span>今日模型任务</span>
                <strong>
                  {status.usage.tasks} / {status.usage.task_limit || '不限'}
                </strong>
              </div>
              <div className="details-line">
                <span>今日模型请求</span>
                <strong>
                  {status.usage.requests} / {status.usage.request_limit || '不限'}
                </strong>
              </div>
              <p className="hint">
                全站共用，按 UTC
                每日重置。一次任务可包含多次请求，失败或取消也可能计数。实际费用以模型服务账单为准。
              </p>
            </>
          )}
          <div className="details-line">
            <span>资料检索</span>
            <strong>{status.retrieval === 'RAGFlow' ? 'RAGFlow + 本地检索' : '本地文档检索'}</strong>
          </div>
          <div className="modal-buttons">
            <button
              className="primary"
              onClick={() => {
                setAccount(false)
                go('projects')
              }}
            >
              管理作品
              <ArrowRight size={16} />
            </button>
          </div>
        </Modal>
      )}
      {offline && (
        <div className="offline">
          {import.meta.env.MODE === 'pages' ? '请允许浏览器保存网站数据，然后重试。' : '暂时连不上服务'}{' '}
          <button onClick={() => refresh()}>重新连接</button>
        </div>
      )}
      {isHome && (
        <section className="sky">
          <div className="sky-bg" />
          <div className="wrap banner">
            <div className="pitch">
              <h1>
                今天，想
                <span>
                  创造
                  <svg viewBox="0 0 160 19" preserveAspectRatio="none" fill="none">
                    <path d="M4 13Q64 -3 155 10" stroke="#AE90FB" strokeWidth="7" strokeLinecap="round" />
                  </svg>
                </span>
                什么？
              </h1>
              <p>
                {import.meta.env.MODE === 'pages'
                  ? '浏览器体验版 · 本地生成，作品保存在这台设备。'
                  : '用一句话生成应用，或把自己的画变成动画和游戏。'}
              </p>
              <Prompt
                home
                value={value}
                set={setValue}
                busy={creating}
                submit={(task, file) => create('app', task, file)}
              />
              <div className="presets">
                {examples.slice(cycle, cycle + 3).map(({ i, Icon, label }) => (
                  <button
                    key={i}
                    onClick={() => {
                      setValue(templates[i].prompt)
                      document.querySelector<HTMLTextAreaElement>('.home-prompt textarea')?.focus()
                    }}
                  >
                    <Icon size={15} />
                    {label}
                  </button>
                ))}
                <IconButton label="换一组灵感" onClick={() => setCycle(cycle ? 0 : 3)}>
                  <Shuffle size={16} />
                </IconButton>
              </div>
            </div>
            <HomeIsland />
          </div>
        </section>
      )}
      <main className="wrap collections">
        {isHome ? (
          <>
            <div className="collection-bar">
              <button className={!recent ? 'selected' : ''} onClick={() => setRecent(false)}>
                <Sparkles size={20} />
                灵感推荐
              </button>
              <button className={recent ? 'selected' : ''} onClick={() => setRecent(true)}>
                <Clock3 size={19} />
                最近作品
              </button>
              <div className="grow" />
              <a href={recent ? '#/projects' : '#/library'}>
                查看全部
                <ChevronRight size={15} />
              </a>
            </div>
            <div className="gallery">
              {recent
                ? mine.slice(0, 4).map(p => <ProjectCard p={p} key={p.id} />)
                : templates.slice(0, 4).map(t => <GalleryCard key={t.key} t={t} />)}
            </div>
            {recent && !mine.length && (
              <div className="empty">
                <FolderOpen size={26} />
                开始一次创作，作品会自动出现在这里。
              </div>
            )}
            <div className="manifesto">
              <div>
                <div className="eyeline">
                  <Orbit size={18} />
                  小小宇宙 · 世界规则创造者
                </div>
                <h2>我画的主角，玩我编的故事。</h2>
                <p>
                  画一只猫，让它潜入海底找珍珠。找到后，去月球还是去灯塔？故事和玩法都由你决定。
                  <br />
                  让孩子在完全不知道自己正在编程的情况下，完成一次真正的软件开发。
                </p>
                <button className="secondary" onClick={() => create('world', undefined, undefined, 'draw')}>
                  画出我的第一幕
                  <ArrowRight size={16} />
                </button>
              </div>
              <div className="story">
                <img src="./art/fish.webp" alt="小鱼" />
                <span>→</span>
                <img src="./art/pearl.webp" alt="珍珠" />
                <span>→</span>
                <img src="./art/rocket.webp" alt="坐上火箭" />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="listing-top">
              <h1>{library ? '灵感库' : '我的作品'}</h1>
              {library ? (
                <button className="primary" onClick={() => go('')}>
                  <Plus size={18} />
                  自由创作
                </button>
              ) : (
                <button className="primary" onClick={() => create('app')}>
                  <Plus size={18} />
                  新建应用
                </button>
              )}
            </div>
            <div className="list-tools">
              {(library
                ? ['全部', '应用', '网站', '游戏', '小小宇宙']
                : ['全部', '应用', '小小宇宙', '已归档']
              ).map(f => (
                <button className={f === filter ? 'chosen' : ''} key={f} onClick={() => setFilter(f)}>
                  {f}
                </button>
              ))}
              <div className="grow" />
              <label>
                <Search size={16} />
                <input
                  type="search"
                  aria-label="搜索作品"
                  placeholder="搜索名称"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </label>
            </div>
            <div className="gallery">
              {library
                ? templates
                    .filter(t => (t.type === filter || filter === '全部') && t.title.includes(search))
                    .map(t => <GalleryCard key={t.key} t={t} />)
                : visible.map(p => <ProjectCard key={p.id} p={p} />)}
            </div>
            <div className="empty">
              <FolderOpen size={25} />
              这里还没有匹配的作品。
              <button className="secondary" onClick={() => go('')}>
                去创作台
              </button>
            </div>
          </>
        )}
      </main>
      <footer className="wrap main-foot">
        Mori Studio <span>每个人都可以是创造者</span>
      </footer>
    </div>
  )
}
