import { planet } from '../world/story/landscape'
import type { Info } from '../types'
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Ellipsis,
  Sparkles,
  Wallet,
  Copy,
  Archive,
  ArchiveRestore,
  Pencil,
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { go, notify, useStore, describe } from '../state'
import { send, updateInfo } from '../api'
import { Modal, IconButton } from '../ui/shared'
export const templates = [
  {
    key: 'coffee',
    title: '林间咖啡 · 自助点单',
    type: '应用',
    prompt: '做一个暖色咖啡店点单页，加入燕麦拿铁、冰美式和可颂，支持加减、清空购物车和总价核对，刷新不丢失。',
  },
  {
    key: 'ledger',
    title: '日常账本 · 收支管理',
    type: '应用',
    prompt: '生成一个简洁的收支账本，能记录不同分类的收入和开销，有结余和分类图表。',
  },
  {
    key: 'game',
    title: '接住星星 · 限时挑战',
    type: '游戏',
    prompt: '做一个星空主题的接星星小游戏，移动篮子接住星星，用方向键或触摸控制，有倒计时和最高分。',
  },
  {
    key: 'portfolio',
    title: '山野影集 · 个人作品集',
    type: '网站',
    prompt: '生成一个自然风格的插画作品集网站，有山脉和海洋分类，点击查看和收藏作品。',
  },
  {
    key: 'tasks',
    title: '计划小站 · 每日清单',
    type: '应用',
    prompt: '做一个任务清单，能新增、勾选、移除，按状态筛选，显示任务完成进度。',
  },
  {
    key: 'timer',
    title: '林间专注 · 番茄时钟',
    type: '应用',
    prompt: '给我做一个番茄钟，可以切换 5、15、25、45 分钟，暂停和重置，统计完成次数。',
  },
  {
    key: 'data',
    title: '经营看板 · 数据分析',
    type: '应用',
    prompt: '把销售数据做成可交互的数据看板，可以按门店、月份分组，切换指标、搜索和查看明细。',
  },
  {
    key: 'island',
    title: '糖果云小岛 · 世界法则',
    type: '小小宇宙',
    prompt: '让糖果从天上落下来，吃糖的小兔会长大。画个新朋友，为它加一条自己的法则。',
  },
]
export type Template = (typeof templates)[number]
export function CardArt({ id }: { id: string }) {
  if (/^set-(forest|ocean|space|snow|shore|town|candy|desert|dream|paper)$/.test(id))
    return (
      <div aria-hidden className="cover cover-picturebook">
        {id === 'set-paper' ? (
          <img alt="" src="./mori.svg" />
        ) : (
          <img alt="" src={id === 'set-dream' ? planet(1444) : './art/' + id + '.webp'} />
        )}
        <img alt="" src="./art/momo.webp" />
      </div>
    )
  const art: Record<string, React.ReactNode> = {
    coffee: (
      <>
        <div className="brand-coffee">◒　BEAN & BLOOM</div>
        <div className="coffee-head">
          Slow
          <br />
          Coffee<span>.</span>
        </div>
        <i className="mini-line">EXPLORE MENU　→</i>
        <img alt="" src="./art/coffee.webp" />
      </>
    ),
    ledger: (
      <>
        <div className="mint-app">
          <div className="mint-mini">
            <Wallet size={16} /> mint<span>概览　 明细　 预算</span>
          </div>
          <div className="mint-dash">
            <div>
              <div>本月结余</div>
              <strong>¥ 8,624.00</strong>
              <svg viewBox="0 0 160 55" fill="none">
                <path d="M0 39 Q20 42 23 30T52 31T76 18T100 18T124 12T160 8L160 55H0" fill="#79D3AF44" />
                <path d="M0 39 Q20 42 23 30T52 31T76 18T100 18T124 12T160 8" stroke="#38B488" strokeWidth="3" />
              </svg>
            </div>
            <div>
              <div>收支分析</div>
              <i />
            </div>
          </div>
          <div className="mint-row">
            最近交易<span> + ¥ 480.00</span>
          </div>
        </div>
      </>
    ),
    game: (
      <>
        <b>STAR CATCH</b>
        <span>接住星星</span>
        <i>▶　开始游戏</i>
        {Array.from({ length: 5 }, (_, i) => (
          <img key={i} alt="" className={'glowstar sg' + i} src="./art/star.webp" />
        ))}
        <div className="pixelhill" />
      </>
    ),
    portfolio: (
      <>
        <svg preserveAspectRatio="xMidYMid slice" viewBox="0 0 320 210">
          <defs>
            <linearGradient id="skyline" x2="0" y2="1">
              <stop stopColor="#CDA8AD" />
              <stop stopColor="#FFD5A1" offset=".55" />
            </linearGradient>
          </defs>
          <rect width="320" height="210" fill="url(#skyline)" />
          <circle cx="221" cy="99" r="36" fill="#FFF2BC" />
          <path
            d="M0 123Q41 75 78 105L96 95L125 116L140 107L168 121L202 108L223 121Q270 78 320 91V210H0"
            fill="#CE8482"
          />
          <path d="M0 98Q50 94 119 134L157 142Q196 134 231 130Q286 114 320 88V210H0" fill="#92566E" />
          <path d="M0 141Q90 135 183 158L320 135V210H0" fill="#E59F80" />
          <path d="M0 102Q62 121 97 158L189 182L279 149L320 129V210H0Z" fill="#4B405C" />
          {Array.from({ length: 30 }, (_, i) => {
            const x = i * 12
            return (
              <path
                d="M0 0l-3 10h2l-4 8h2l-6 10h7v8h4v-8h7l-6-10h2l-4-8h2z"
                fill="#322F47"
                key={i}
                transform={
                  'translate(' +
                  x +
                  ' ' +
                  (97 + (170 - Math.abs(170 - x)) * 0.56 + (i % 7) * 4) +
                  ') scale(' +
                  (1 + (i % 3) * 0.38) +
                  ')'
                }
              />
            )
          })}
          <path d="M0 131Q20 128 47 157Q122 188 160 202Q244 178 320 161V210H0" fill="#322F47" />
        </svg>
        <b>Somewhere</b>
        <small>NOTES FROM THE WILD</small>
      </>
    ),
    timer: (
      <>
        <img src="./art/clock.webp" alt="" />
        <b>
          Focus<small>放慢一点</small>
        </b>
      </>
    ),
    tasks: (
      <>
        <div className="paper-list">
          <strong>Today's plan</strong>
          {['晨间阅读', '整理灵感', '给小花浇水'].map((x, i) => (
            <div key={i}>
              <Check size={12} />
              {x}
            </div>
          ))}
        </div>
        <img src="./art/flowers.webp" alt="" />
      </>
    ),
    data: (
      <>
        <div className="chart-caption">
          <b>Market</b>　生意小报
        </div>
        <strong>¥ 128,900</strong>
        <div className="tiny-bars">
          {[24, 36, 30, 50, 59, 42, 37, 75, 53, 83, 70, 96].map((h, i) => (
            <i key={i} style={{ height: h + '%' }} />
          ))}
        </div>
      </>
    ),
    island: (
      <>
        <img alt="" src="./art/island.webp" />
        <img alt="" src="./art/momo.webp" />
      </>
    ),
  }
  return (
    <div aria-hidden className={'cover cover-' + (art[id] ? id : 'abstract')}>
      {art[id] || (
        <>
          <img alt="" src="./mori.svg" />
          <b>Mori Studio</b>
        </>
      )}
    </div>
  )
}
export function GalleryCard({ t }: { t: Template }) {
  const [open, setOpen] = useState(false)
  const { creating, create, status, ready } = useStore()
  const [brand, rename] = useState(t.title.split(' · ')[0]),
    [accent, paint] = useState('保留原色'),
    [audience, focus] = useState(''),
    [extra, write] = useState(t.prompt)
  const island = t.key === 'island'
  const brief = [
    extra.trim(),
    brand.trim() && brand.trim() !== t.title.split(' · ')[0] ? '标题改为「' + brand.trim() + '」' : '',
    accent === '保留原色' ? '' : '强调色用' + accent,
    audience.trim() ? '面向「' + audience.trim() + '」' : '',
  ]
    .filter(Boolean)
    .join('\n')
  const useTemplate = () =>
    island
      ? create('world', undefined, undefined, 'island')
      : create('app', { prompt: brief, template: t.key, only_plan: false, cloud: false })
  return (
    <>
      <button className="entry-card group" onClick={() => setOpen(true)}>
        <CardArt id={t.key} />
        <div className="caption">
          <div>{t.title}</div>
          <ArrowUpRight size={17} />
        </div>
      </button>
      {open && (
        <Modal title={t.title} close={() => setOpen(false)} cls="template-view">
          <CardArt id={t.key} />
          {island ? (
            <p className="hint">{t.prompt}</p>
          ) : (
            <>
              <div className="template-fields">
                <label>
                  作品标题
                  <input
                    aria-label="作品标题"
                    maxLength={22}
                    value={brand}
                    onChange={e => rename(e.target.value)}
                    className="input"
                  />
                </label>
                <label>
                  强调色
                  <select
                    className="input"
                    aria-label="强调色"
                    value={accent}
                    onChange={e => paint(e.target.value)}
                  >
                    {['保留原色', '蓝色', '绿色', '紫色', '橙色', '粉色', '红色'].map(c => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  目标用户
                  <input
                    maxLength={35}
                    aria-label="目标用户"
                    className="input"
                    value={audience}
                    onChange={e => focus(e.target.value)}
                    placeholder="如，周末来逛市集的朋友"
                  />
                </label>
              </div>
              <label className="template-prompt">
                创作需求
                <textarea
                  className="input"
                  rows={3}
                  maxLength={1700}
                  value={extra}
                  onChange={e => write(e.target.value)}
                />
              </label>
              <p className="hint">
                {t.key === 'data'
                  ? '模板使用示例数据。要用自己的表格，请在首页上传并选择「本地创作」，输入「生成数据看板」。'
                  : '套用模板会保留原有功能，支持自定义标题、配色和受众。'}
                {status.model ? '如需改版，可让 AI 按需求先做计划。' : ''}
              </p>
            </>
          )}
          <div className="modal-buttons">
            {status.model && t.key !== 'island' && (
              <button
                className="secondary"
                disabled={!ready || creating || !brand.trim() || !extra.trim()}
                onClick={() => create('app', { prompt: brief, only_plan: true, cloud: true })}
              >
                <Sparkles size={16} />用 AI 重新设计
              </button>
            )}
            <button
              className="primary"
              disabled={!ready || creating || !brand.trim() || !extra.trim()}
              onClick={useTemplate}
            >
              {t.key === 'island' ? '创造小岛' : '使用此模板'}
              <ArrowRight size={16} />
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
export function ProjectCard({ p }: { p: Info }) {
  const { refresh } = useStore()
  const [menu, toggle] = useState(false),
    [modal, edit] = useState(false),
    [title, name] = useState(p.title)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const close = (ev: Event) => {
      if (!ref.current?.contains(ev.target as Node)) toggle(false)
    }
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [])
  async function action(kind: string) {
    toggle(false)
    try {
      if (kind === 'name') {
        await updateInfo(p.id, { title })
        edit(false)
      }
      if (kind === 'archive') {
        await updateInfo(p.id, { archived: !p.archived })
        notify(p.archived ? '作品已恢复' : '已收入归档，可以随时恢复')
      }
      if (kind === 'copy') {
        const copy = await send<Info>('/projects/' + p.id + '/copy', {})
        go(copy.kind + '/' + copy.id)
      }
      await refresh()
    } catch (e) {
      notify(describe(e))
    }
  }
  return (
    <div className="project-card" ref={ref}>
      <button className="entry-card" onClick={() => go(p.kind + '/' + p.id)}>
        <CardArt id={p.cover} />
        <div className="caption">
          <div>{p.title}</div>
        </div>
        <div className="since">
          {p.kind === 'world' ? '小小宇宙' : '应用'} · {p.current ? 'v' + p.current : '草稿'} ·{' '}
          {new Date(p.updated).toLocaleString('zh-CN', {
            month: 'numeric',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </button>
      <IconButton className="more-card" label={'管理' + p.title} onClick={() => toggle(!menu)}>
        <Ellipsis size={18} />
      </IconButton>
      {menu && (
        <div className="popover">
          <button
            onClick={() => {
              edit(true)
              toggle(false)
            }}
          >
            <Pencil size={15} />
            重命名
          </button>
          <button onClick={() => action('copy')}>
            <Copy size={15} />
            复制作品
          </button>
          <button onClick={() => action('archive')}>
            {p.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
            {p.archived ? '移出归档' : '归档'}
          </button>
        </div>
      )}
      {modal && (
        <Modal title="重命名作品" close={() => edit(false)}>
          <form
            className="flow"
            onSubmit={e => {
              e.preventDefault()
              action('name')
            }}
          >
            <input className="input" maxLength={60} value={title} onChange={e => name(e.target.value)} />
            <button className="primary" disabled={!title.trim()}>
              保存
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}
