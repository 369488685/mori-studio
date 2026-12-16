import { expect, it } from 'vitest'
import { blank, changeMode, piece } from './author'
import { Director } from './director'
import { compose, reviseScene } from './language'
import { objective, type Scene } from './model'
import { planPlot, repairCast } from './plot'
import type { Thing } from '../engine'

const actors: Thing[] = [
  { id: 'draw', kind: 'doodle', name: '小点点', x: 14, y: 74 },
  { id: 'maru', kind: 'doodle', name: '小丸子', x: 31, y: 18 },
]
const intro = '遇到一只可爱的小白兔'
const finish = '手拉手回家'
const scene = (): Scene => ({
  ...changeMode(blank('draw', 'candy'), 'find'),
  intro,
  finish,
  start: { x: 14, y: 74 },
})
it('directs the opening and finale without rebuilding the existing project', () => {
  const original = scene()
  const plan = planPlot(original, actors)
  expect(original.mode).toBe('find')
  expect(original.objects).toHaveLength(1)
  expect(plan.changed).toBe(true)
  expect(plan.scene).toMatchObject({
    intro,
    finish,
    hero: 'draw',
    mode: 'explore',
    place: 'candy',
    meet: plan.partner!.id,
    finale: { action: 'home', friend: plan.partner!.id },
  })
  expect(objective(plan.scene, actors)).toBe('走到小白兔身边')
  expect(planPlot(plan.scene, actors).changed).toBe(false)
  expect(planPlot(original, actors, { keep: true }).scene).toMatchObject({ mode: 'find', target: 3 })
  const sim = new Director(plan.scene)
  sim.tick(0.25)
  sim.finishExploring()
  expect(sim.status).toBe('playing')
  sim.aimAt(plan.partner!)
  sim.tick(1)
  expect(sim.status).toBe('ending')
  sim.tick(1.2)
  expect(sim.ending!.linked).toBe(true)
  const x = sim.ending!.hero.x
  sim.tick(3)
  expect(sim.status).toBe('won')
  expect(Math.abs(sim.ending!.hero.x - x)).toBeGreaterThan(14)
  expect(Math.abs(sim.ending!.hero.x - sim.ending!.house!.x)).toBeLessThan(9)
  expect(plan.scene.start.x).toBe(14)
  expect(sim.passage).toBe('')
})
it('recognizes hand drawn companions, ignores speech and offers a way to draw unknown ones', () => {
  const original = scene()
  const a = planPlot(
    { ...original, intro: '黄昏在森林遇见了小丸子', finish: '一起去海边跳舞，天空出现彩虹' },
    actors,
  )
  expect(a.scene).toMatchObject({
    place: 'forest',
    weather: 'sunset',
    finale: { place: 'shore', action: 'dance', rainbow: true },
  })
  expect(a.partner?.source).toBe('@maru')
  expect(planPlot({ ...original, intro: '碰到一只会唱歌的云朵鲸' }, actors).missing).toBe('云朵鲸')
  expect(planPlot({ ...original, intro: '在海边遇到一只会说话的云朵鲸' }, actors).missing).toBe('云朵鲸')
  for (const text of ['不要遇到兔子', '他说“遇到一只小兔子”', '想念我的家'])
    expect(planPlot({ ...original, intro: text, finish: '' }, actors).changed).toBe(false)
  const b = planPlot({ ...a.scene, intro: '换成在雪地遇到小狐狸' }, actors)
  expect(b.partner?.source).toBe('fox')
  expect(b.scene.objects).toHaveLength(a.scene.objects.length)
  const repaired = repairCast({ ...a.scene, objects: [] })
  expect(repaired.meet).toBeNull()
  expect(repaired.finale?.friend).toBeNull()
})
it('applies explicit quantities without confusing them with the number of friends', () => {
  const s = planPlot(
    { ...scene(), intro: '在海底遇见一只小兔子，接住五颗珍珠', finish: '一起转圈' },
    actors,
  ).scene
  expect(s).toMatchObject({ mode: 'catch', place: 'ocean', target: 5, finale: { action: 'spin' } })
  expect(s.objects.some(o => o.source === 'pearl')).toBe(true)
  expect(s.objects.some(o => o.source === 'bunny' && o.role === 'friend')).toBe(true)
  expect(planPlot(s, actors).changed).toBe(false)
})
it('handles a dialogue, direct revision, and a companion even with 点点 in the hero name', () => {
  const line = '小点点在糖果城堡遇到一只兔子，然后手拉手回家'
  const story = compose(line, 'draw', actors, 'paper')
  expect(story.scenes).toHaveLength(1)
  expect(story.scenes[0]).toMatchObject({ place: 'candy', mode: 'explore', finale: { action: 'home' } })
  const s = reviseScene(scene(), '在冰雪山谷遇到小熊，结尾改成一起跳舞', actors)
  expect(s).toMatchObject({ mode: 'explore', place: 'snow', finale: { action: 'dance' } })
  expect(s.objects.find(o => o.id === s.meet)?.source).toBe('bear')
})
it('does not override portal rules, routes, or a hand-placed and already named friend', () => {
  const rabbit = { ...piece('friend', 'bunny', { x: 65, y: 72 }), line: '去哪儿玩？' }
  const s = scene()
  s.objects.push(rabbit)
  s.exits = [{ to: 'next', label: '继续' }]
  s.magic = [
    {
      id: 'hello',
      when: 'meet',
      object: rabbit.id,
      then: 'portal',
      to: 'next',
      line: '',
      n: 1,
      sky: 'clear',
      enabled: true,
    },
  ]
  const plan = planPlot(s, actors)
  expect(plan.scene.exits).toBe(s.exits)
  expect(plan.partner).toBe(rabbit)
  const sim = new Director(plan.scene)
  sim.aimAt(rabbit)
  sim.tick(2)
  sim.skipEnding()
  expect(sim.status).toBe('won')
  expect(sim.passage).toBe('next')
})
