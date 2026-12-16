import { useState } from 'react'
import { ArrowRight, ChevronDown, Plus, Sparkles, Trash2, WandSparkles } from 'lucide-react'
import { IconButton } from '../../ui/shared'
import { newId, type Thing } from '../engine'
import type { Change } from './Inspector'
import { keys, skies, sourceName, spells, triggers, type Magic, type Scene } from './model'
import { spokenRule } from './language'
import { available, magicName, warning } from './magic'

export function MagicBook({
  s,
  following,
  update,
  actors,
  gifts,
}: {
  s: Scene
  gifts: string[]
  following: Scene[]
  update: Change
  actors: Thing[]
}) {
  const list = s.magic || []
  const [open, view] = useState('')
  const [text, say] = useState('')
  const heard = text.trim() ? spokenRule(text, s, actors) : undefined
  const options = available(s)
  function add(part: Partial<Magic> = {}) {
    if (list.length >= 12) return
    const rule: Magic = {
      id: newId(),
      when: options.includes('tap')
        ? 'tap'
        : options.includes('score')
          ? 'score'
          : options.includes('beat')
            ? 'beat'
            : 'time',
      then: 'weather',
      sky: 'snow',
      n: 1,
      line: '有魔法！',
      enabled: true,
      ...part,
    }
    update({ magic: [...list, rule] }, '添加故事法则')
    view(rule.id)
  }
  function change(m: Magic, part: Partial<Magic>, group = false) {
    update({ magic: list.map(item => (item.id === m.id ? { ...item, ...part } : item)) }, '编辑故事法则', group)
  }
  return (
    <div className="edit-fields magic-panel">
      <div className="field-line">
        <WandSparkles size={18} />
        <b>我的世界，我定法则</b>
        <i />
        <button onClick={() => add()} disabled={list.length >= 12}>
          <Plus size={15} />
          加法则
        </button>
      </div>
      {list.length === 0 && (
        <div className="spell-pitch">
          <img src="./art/star.webp" alt="" />
          <b>当……就……</b>
          <p>每个道具都可以有秘密。拼一条法则，看看舞台怎么变。</p>
        </div>
      )}
      {list.map((m, i) => {
        const group =
          m.when === 'collect' ? 'prize' : m.when === 'hit' ? 'danger' : m.when === 'meet' ? 'friend' : null
        const reason = warning(s, m)
        return (
          <section className="spell-card" data-on={m.enabled} key={m.id}>
            <div className="field-line">
              <b>法则 {i + 1}</b>
              <i />
              <button
                role="switch"
                aria-label={'法则 ' + (i + 1)}
                aria-checked={m.enabled}
                className="law-switch"
                onClick={() => change(m, { enabled: !m.enabled })}
              >
                <i />
              </button>
              <IconButton
                label="删除故事法则"
                onClick={() => update({ magic: list.filter(r => r.id !== m.id) }, '删除故事法则')}
              >
                <Trash2 size={15} />
              </IconButton>
            </div>
            <button className="spell-title" onClick={() => view(open === m.id ? '' : m.id)}>
              <span>{magicName(m, s, actors, following)}</span>
              <ChevronDown size={16} />
            </button>
            {reason && <p className="spell-error">{reason}</p>}
            {open === m.id && (
              <div className="spell-editor">
                <div className="field-line">
                  <b>当</b>
                  <select
                    aria-label="法则条件"
                    value={m.when}
                    onChange={e => change(m, { when: e.target.value as Magic['when'], object: null, n: 1 })}
                  >
                    {keys(triggers)
                      .filter(k => k === m.when || options.includes(k))
                      .map(k => (
                        <option key={k} value={k}>
                          {triggers[k]}
                        </option>
                      ))}
                  </select>
                </div>
                {['score', 'time', 'beat'].includes(m.when) && (
                  <div className="field-line">
                    <span>{m.when === 'time' ? '经过' : '第'}</span>
                    <select aria-label="法则数字" value={m.n} onChange={e => change(m, { n: +e.target.value })}>
                      {Array.from(
                        {
                          length: Math.max(
                            m.n,
                            m.when === 'score' ? s.target : m.when === 'beat' ? s.steps.length : 120,
                          ),
                        },
                        (_, j) => (
                          <option key={j + 1} value={j + 1}>
                            {j + 1} {m.when === 'time' ? '秒' : m.when === 'beat' ? '个动作' : '个宝物'}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                )}
                {(group || m.when === 'tap') && (
                  <select
                    aria-label="指定道具"
                    value={m.object || ''}
                    onChange={e => change(m, { object: e.target.value || null })}
                  >
                    <option value="">任意一个</option>
                    {s.objects
                      .filter(o => !group || o.role === group)
                      .map((o, j) => (
                        <option key={o.id} value={o.id}>
                          {j + 1}. {sourceName(o.source, actors)}
                        </option>
                      ))}
                  </select>
                )}
                <div className="field-line">
                  <b>就</b>
                  <select
                    aria-label="法则效果"
                    value={m.then}
                    onChange={e => {
                      const effect = e.target.value as Magic['then']
                      change(m, { then: effect, to: effect === 'portal' ? following[0]?.id : null })
                    }}
                  >
                    {keys(spells)
                      .filter(
                        k =>
                          k === m.then ||
                          ((k !== 'portal' || following.length > 0) &&
                            (s.mode !== 'movie' || !['heal', 'shield', 'slow'].includes(k))),
                      )
                      .map(k => (
                        <option key={k} value={k}>
                          {spells[k]}
                        </option>
                      ))}
                  </select>
                </div>
                {m.then === 'gift' && (
                  <input
                    aria-label="宝贝名字"
                    placeholder="送什么？比如月亮钥匙"
                    value={m.gift || ''}
                    maxLength={18}
                    onChange={e => change(m, { gift: e.target.value }, true)}
                  />
                )}
                {m.then === 'weather' && (
                  <select
                    aria-label="变成什么天气"
                    value={m.sky}
                    onChange={e => change(m, { sky: e.target.value as Magic['sky'] })}
                  >
                    {keys(skies).map(k => (
                      <option key={k} value={k}>
                        {skies[k]}
                      </option>
                    ))}
                  </select>
                )}
                {m.then === 'say' && (
                  <input
                    aria-label="法则台词"
                    value={m.line}
                    maxLength={60}
                    onChange={e => change(m, { line: e.target.value }, true)}
                  />
                )}
                {m.then === 'portal' && (
                  <select
                    aria-label="传送目的地"
                    value={m.to || ''}
                    onChange={e => change(m, { to: e.target.value })}
                  >
                    {following.map(n => (
                      <option key={n.id} value={n.id}>
                        {n.title}
                      </option>
                    ))}
                  </select>
                )}
                <label>
                  <b>需要背包里有</b>
                  <select
                    aria-label="背包条件"
                    value={m.need || ''}
                    onChange={e => change(m, { need: e.target.value })}
                  >
                    <option value="">不用带东西</option>
                    {Array.from(new Set([...gifts, ...(m.need ? [m.need] : [])])).map(g => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </section>
        )
      })}
      {list.length < 12 && (
        <form
          className="spell-voice"
          onSubmit={e => {
            e.preventDefault()
            if (heard) {
              add(heard)
              say('')
            }
          }}
        >
          <label>
            <b>说一句法则</b>
            <input
              aria-label="说一句法则"
              value={text}
              onChange={e => say(e.target.value)}
              maxLength={100}
              placeholder={s.mode === 'movie' ? '第一个动作就下雪' : '收到第二颗星星就下雪'}
            />
          </label>
          {text && <p>{heard ? magicName(heard, s, actors, following) : '可以试试「过了两秒就出彩虹」'}</p>}
          {heard && (
            <button className="secondary">
              <Plus size={15} />
              用这条法则
            </button>
          )}
        </form>
      )}
      {list.length < 12 && (
        <div className="spell-examples">
          <b>
            <Sparkles size={15} />
            试一条灵感
          </b>
          {options.includes('tap') && (
            <button
              onClick={() => add({ when: 'tap', object: s.objects[0].id, then: 'gift', gift: '月亮钥匙' })}
            >
              点一下道具
              <ArrowRight size={14} />
              得到月亮钥匙
            </button>
          )}
          {options.includes('score') && (
            <button
              onClick={() => add({ when: 'score', n: Math.min(s.target, 2), then: 'weather', sky: 'snow' })}
            >
              收到第 {Math.min(s.target, 2)} 个宝物
              <ArrowRight size={14} />
              下雪
            </button>
          )}
          {options.includes('meet') && following.length > 0 && (
            <button onClick={() => add({ when: 'meet', then: 'portal', to: following[0].id })}>
              遇见伙伴
              <ArrowRight size={14} />
              穿过传送门
            </button>
          )}
          {options.includes('hit') && (
            <button onClick={() => add({ when: 'hit', then: 'slow' })}>
              碰到障碍
              <ArrowRight size={14} />
              慢下来 4 秒
            </button>
          )}
          <button onClick={() => add({ when: 'time', n: 2, then: 'rainbow' })}>
            过了 2 秒<ArrowRight size={14} />
            挂上彩虹
          </button>
        </div>
      )}
    </div>
  )
}
