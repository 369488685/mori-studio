import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock3,
  Dices,
  FilePlus2,
  FolderOpen,
  Orbit,
  Palette,
  Sparkles,
} from 'lucide-react'
import { Brand } from '../../ui/shared'
import { ProjectCard } from '../../home/Cards'
import { describe, go, notify, useStore } from '../../state'
import { fromOutline } from './author'
import { inspiration } from './inspiration'
import { rainbowStory } from './rainbow'
import { duet } from './duet'
import { postman } from './postman'
import { createBook, readBook, storyWorld } from './book'
import './universe.css'

const starts = [
  { id: 'draw', label: '画主角', small: '把涂鸦捏成玩偶', Icon: Palette },
  { id: 'write', label: '我来讲故事', small: '用一句话排出分镜', Icon: BookOpen },
  { id: 'surprise', label: '随机故事', small: '抽一段奇妙的冒险', Icon: Dices },
  { id: 'blank', label: '从空白开始', small: '画场景，定玩法', Icon: FilePlus2 },
] as const
const tales = [
  {
    id: 'duet',
    label: '小点点的新朋友',
    small: '牵着小白兔回家',
    bg: 'set-candy',
    art: 'bunny',
    tag: '手绘玩偶',
  },
  {
    id: 'story',
    label: '海底的来信',
    small: '收集珍珠，选一张船票',
    bg: 'set-ocean',
    art: 'fish',
    tag: '双结局',
  },
  {
    id: 'postman',
    label: '小小邮差',
    small: '帮信封贴上两颗星星',
    bg: 'set-forest',
    art: 'star',
    tag: 'AI 编排样例',
  },
  {
    id: 'rainbow',
    label: '藏起来的彩虹',
    small: '拿到钥匙，打开贝壳',
    bg: 'set-shore',
    art: 'shell',
    tag: '自由互动',
  },
  {
    id: 'island',
    label: '法则小岛',
    small: '吃到糖果，兔子就变大',
    bg: 'island',
    art: 'momo',
    tag: '法则实验室',
  },
] as const

export default function Universe() {
  const { create, creating, offline, ready, projects, refresh, help } = useStore()
  const [working, busy] = useState(false)
  const upload = useRef<HTMLInputElement>(null)
  const recent = projects.filter(p => p.kind === 'world' && !p.archived)
  const disabled = working || creating || !ready
  useEffect(() => {
    void refresh()
  }, [refresh])
  async function start(id: (typeof starts)[number]['id'] | (typeof tales)[number]['id'] | File) {
    if (disabled) return
    if (typeof id === 'string' && id !== 'postman' && id !== 'surprise' && id !== 'rainbow' && id !== 'duet')
      return create('world', undefined, undefined, id)
    busy(true)
    try {
      if (offline) await refresh()
      if (useStore.getState().offline) throw Error('请先重新连接创作台。')
      let next
      if (typeof id !== 'string') {
        const { title, world } = await readBook(id)
        next = await createBook(title, world)
      } else if (id === 'duet') {
        next = await createBook('小点点的新朋友', await duet(), 'story')
      } else {
        const story =
          id === 'rainbow'
            ? rainbowStory()
            : id === 'postman'
              ? fromOutline(postman, 'momo')
              : inspiration('momo')
        next = await createBook(
          id === 'rainbow' ? '藏起来的彩虹' : id === 'postman' ? '小小邮差' : story.scenes[0].title,
          storyWorld(story),
          'story',
        )
      }
      go('world/' + next.id)
    } catch (e) {
      notify(describe(e))
    } finally {
      busy(false)
    }
  }
  return (
    <div className="universe-home">
      <header className="universe-bar">
        <div>
          <Brand />
          <a href="#/" className="to-workspace">
            创作台
          </a>
          <ChevronRight size={15} />
          <b>小小宇宙</b>
          <span className="grow" />
          <input
            ref={upload}
            type="file"
            hidden
            aria-label="选择绘本文件"
            accept=".json,application/json"
            onChange={e => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) void start(file)
            }}
          />
          <button
            onClick={() => upload.current?.click()}
            disabled={disabled}
            title="打开 .mori.json 文件，创作一个新副本"
          >
            <FolderOpen size={17} />
            打开绘本
          </button>
          <button aria-label="使用指南" onClick={() => help(true)}>
            <BookOpen size={17} />
            <span>使用指南</span>
          </button>
        </div>
      </header>
      {offline && (
        <div className="offline">
          暂时连不上创作台 <button onClick={() => refresh()}>重新连接</button>
        </div>
      )}
      <main>
        <section className="universe-intro">
          <div className="universe-picture" aria-hidden>
            <img src="./art/puff.webp" className="uni-cloud" alt="" />
            <img src="./art/planet.webp" className="uni-planet" alt="" />
            <svg viewBox="0 0 540 220" fill="none">
              <path
                d="M10 191 C-2 90 260 30 322 117 C371 185 190 161 285 85 Q370 24 532 55"
                stroke="#a39ae5"
                strokeDasharray="6 8"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
            <img src="./art/rocket.webp" className="uni-rocket" alt="" />
            <img src="./art/star.webp" className="uni-star" alt="" />
            <img src="./art/star.webp" className="uni-star little" alt="" />
          </div>
          <div className="uni-welcome">
            <strong>
              <Orbit size={19} />
              小小宇宙 · 世界规则创造者
            </strong>
            <h1>
              今天，谁来当<span>主角</span>？
            </h1>
            <p>把画捏成玩偶，写下它会遇见谁、接下来会发生什么。</p>
          </div>
        </section>
        <div className="universe-starts">
          {starts.map(({ id, label, small, Icon }) => (
            <button
              className={'start-' + id}
              key={id}
              aria-label={label}
              onClick={() => start(id)}
              disabled={disabled}
            >
              <i>
                <Icon size={27} strokeWidth={2.2} />
              </i>
              <span>
                <b>{label}</b>
                <small>{small}</small>
              </span>
              <ArrowRight size={19} />
            </button>
          ))}
        </div>
        <section className="uni-tales">
          <h2>
            <Sparkles size={21} />
            试试这些故事<small>打开后可以随便改</small>
          </h2>
          <div>
            {tales.map(({ id, label, small, bg, art, tag }) => (
              <button key={id} aria-label={'打开' + label} disabled={disabled} onClick={() => start(id)}>
                <span className={'uni-cover uni-' + id}>
                  <img alt="" src={'./art/' + bg + '.webp'} />
                  <img alt="" src={'./art/' + art + '.webp'} />
                  {id === 'duet' && <img className="duet-cover-hero" src="./art/kitten.webp" alt="" />}
                  <em>{tag}</em>
                </span>
                <span className="uni-title">
                  <span>
                    <b>{label}</b>
                    <small>{small}</small>
                  </span>
                  <i>
                    <ArrowRight size={19} />
                  </i>
                </span>
              </button>
            ))}
          </div>
        </section>
        {!!recent.length && (
          <section className="uni-recent">
            <h2>
              <Clock3 size={21} />
              接着创作
              <a href="#/projects">
                全部作品 <ChevronRight size={15} />
              </a>
            </h2>
            <div className="gallery">
              {recent.slice(0, 4).map(p => (
                <ProjectCard key={p.id} p={p} />
              ))}
            </div>
          </section>
        )}
        <footer>每一个「如果……就……」，都是你写下的世界法则。</footer>
      </main>
    </div>
  )
}
