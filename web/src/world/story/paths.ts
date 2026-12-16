import { newId } from '../engine'
import { routes, type Scene, type Story, type Way } from './model'
import { warning } from './magic'

export type Link = Way & { magic?: boolean }
// A start portal bypasses all the normal choices in this scene.
export function destinations(story: Story, index: number): Link[] {
  const scene = story.scenes[index]
  const jumps =
    scene.magic?.filter(m => m.enabled && ['portal', 'finish'].includes(m.then) && !warning(scene, m)) || []
  const forced = jumps.find(m => m.when === 'begin' && !m.need?.trim())
  const spells = (forced ? [forced] : jumps).map(m => ({
    label: m.then === 'portal' ? '传送门' : '法则结局',
    to: m.then === 'portal' && m.to ? m.to : 'end',
    magic: true,
  }))
  if (forced) return spells
  const exits = routes(story, index)
  return [...(exits.length ? exits : [{ label: '故事结束', to: 'end' }]), ...spells]
}

export function connections(story: Story) {
  const reachable = new Set([story.scenes[0].id])
  const ends: number[] = []
  const links = story.scenes.map((s, i) => {
    const exits = destinations(story, i)
    if (reachable.has(s.id)) {
      for (const e of exits) if (e.to !== 'end') reachable.add(e.to)
      if (exits.some(e => e.to === 'end')) ends.push(i)
    }
    return exits
  })
  return { links, reachable, ends, missing: story.scenes.length - reachable.size }
}

const end: Way = { label: '故事结束', to: 'end' }
const titleFor = (s: Scene) => '去' + (s.title.trim().slice(0, 45) || '下一幕')
const canContinue = (s: Scene) =>
  !s.magic?.some(
    m => m.enabled && m.when === 'begin' && !m.need?.trim() && (m.then === 'portal' || m.then === 'finish'),
  )
export function lastStop(story: Story, prefer: number) {
  const { ends } = connections(story)
  const possible = ends.filter(
    i => canContinue(story.scenes[i]) && destinations(story, i).some(t => !t.magic && t.to === 'end'),
  )
  return possible.includes(prefer) ? prefer : (possible.at(-1) ?? -1)
}

// An empty exit list means "the next scene", except at the very end. Seal
// the old tail whenever appending to a different branch, preventing leakage.
export function extend(story: Story, more: Story, at: number, branch = false): Story {
  const old = story.scenes,
    first = more.scenes[0]
  if (at < 0 || !canContinue(old[at])) throw Error('有一条开场法则会直接跳走。先暂停它，就能接上新的一幕。')
  const scenes = old.map((s, i) => {
    if (i !== at) return !s.exits.length && i === old.length - 1 ? { ...s, exits: [end] } : s
    if (!branch && !s.exits.length && i === old.length - 1) return s
    const exits = routes(story, i)
    const next = { label: titleFor(first), to: first.id }
    if (branch) {
      if (exits.length >= 3) throw Error('这一幕已有三条路，先换掉其中一条吧。')
      return { ...s, exits: [...(exits.length ? exits : [{ label: '在这里结束', to: 'end' }]), next] }
    }
    const slot = exits.findIndex(o => o.to === 'end')
    if (slot < 0) throw Error('选一幕结局，再接上后面的故事吧。')
    return { ...s, exits: exits.map((e, j) => (j === slot ? next : e)) }
  })
  return { scenes: [...scenes, ...more.scenes] }
}
export function duplicate(story: Story, at: number): Story {
  const s = story.scenes[at]
  const copy = { ...s, id: newId(), title: s.title.slice(0, 41) + ' · 副本' }
  const scenes = story.scenes.slice()
  scenes.splice(at, 1, { ...s, exits: [] }, copy)
  return { scenes }
}
export function sources(story: Story, index: number) {
  const { reachable } = connections(story)
  return story.scenes
    .slice(0, index)
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => reachable.has(s.id) && s.exits.length < 3 && canContinue(s))
}
export function connect(story: Story, from: number, to: number) {
  if (!sources(story, to).some(a => a.i === from) || to >= story.scenes.length) return story
  const next = story.scenes[to]
  return {
    scenes: story.scenes.map((s, i) =>
      i !== from ? s : { ...s, exits: [...routes(story, from), { label: titleFor(next), to: next.id }] },
    ),
  }
}

// Standalone previews may borrow prerequisites from earlier scenes.
// Full performances always start empty and only keep what a player earned.
export function previewBag(story: Story, at: number) {
  if (at < 1) return []
  const prior = story.scenes
    .slice(0, at)
    .flatMap(s => (s.magic || []).filter(m => m.enabled && m.then === 'gift').map(m => m.gift?.trim()))
  const present = story.scenes[at]
  const needs = [...(present.magic || []).map(m => m.need?.trim() || ''), present.goal?.trim() || '']
  return [...new Set(needs.filter(k => k && prior.includes(k)))]
}
