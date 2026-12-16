import type { Thing } from '../engine'
import { keys, skies, spells, triggers, sourceName, duration, type Magic, type Scene } from './model'
export function available(s: Scene) {
  return keys(triggers).filter(k => {
    if (k === 'time' || k === 'begin') return true
    if (k === 'tap') return s.mode === 'explore' && s.objects.length > 0
    if (s.mode === 'movie') return k === 'beat'
    if (k === 'hit') return s.objects.some(o => o.role === 'danger')
    if (k === 'meet') return s.objects.some(o => o.role === 'friend')
    if (k === 'beat') return false
    return s.mode !== 'dodge' && (s.mode !== 'explore' || s.objects.some(o => o.role === 'prize'))
  })
}
export function warning(s: Scene, m: Magic) {
  if (m.then === 'gift' && !m.gift?.trim()) return '给背包里的宝贝取个名字吧。'
  if (m.then === 'gift' && m.need?.trim() === m.gift?.trim())
    return '这个宝贝得先有自己才能拿到，试试换个条件。'
  if (!available(s).includes(m.when)) return '这一幕暂时触发不了，换个条件试试。'
  if (
    m.when === 'score' &&
    m.n > (s.mode === 'explore' ? s.objects.filter(o => o.role === 'prize').length : s.target)
  )
    return '这时已经过关了，试试更小的数字。'
  if (m.when === 'beat' && m.n > s.steps.length) return '还没有这个动作。'
  if (
    m.when === 'time' &&
    ((s.mode === 'movie' && m.n > duration(s)) || (s.mode === 'dodge' && m.n > s.seconds))
  )
    return '这时表演已经结束啦。'
  if (
    m.when === 'meet' &&
    s.mode === 'catch' &&
    !s.objects.some(o => o.role === 'friend' && (!m.object || o.id === m.object) && Math.abs(o.y - 79) < 20)
  )
    return '把伙伴挪到主角旁边，才能碰到它。'
  return ''
}
export function magicName(m: Magic, s: Scene, actors: Thing[], following: Scene[]) {
  const o = s.objects.find(a => a.id === m.object)
  let when = triggers[m.when]
  if (m.when === 'time') when = '过了 ' + m.n + ' 秒'
  if (m.when === 'beat') when = '第 ' + m.n + ' 个动作'
  if (m.when === 'score') when = '收到第 ' + m.n + ' 个宝物'
  if (o) when = (m.when === 'tap' ? '点一下' : '碰到') + sourceName(o.source, actors)
  if (m.need?.trim()) when = '有「' + m.need.trim() + '」时，' + when
  const effect =
    m.then === 'gift'
      ? '得到「' + (m.gift || '宝贝') + '」'
      : m.then === 'weather'
        ? skies[m.sky]
        : m.then === 'portal'
          ? '传送到' + (following.find(a => a.id === m.to)?.title || '下一幕')
          : m.then === 'say'
            ? '说「' + m.line + '」'
            : m.then === 'slow'
              ? '慢下来 4 秒'
              : m.then === 'shield'
                ? '保护罩 4 秒'
                : spells[m.then]
  return when + ' → ' + effect
}
