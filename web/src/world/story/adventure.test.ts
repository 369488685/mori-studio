import { expect, it } from 'vitest'
import { compose } from './language'
import { anchor, castPose, Director } from './director'
import { previewBag } from './paths'
import { rainbowStory } from './rainbow'
import { resample } from './trace'
it('understands a spoken puzzle and enforces the order of its custom keys', () => {
  const s = compose(
    '在海边，点击小鱼就得到钥匙，有了钥匙，点击贝壳就得到珍珠。然后去森林跳舞。',
    'momo',
    [],
    'paper',
  ).scenes[0]
  expect(s.mode).toBe('explore')
  expect(s.goal).toBe('珍珠')
  expect(s.magic).toMatchObject([
    { when: 'tap', then: 'gift', gift: '钥匙' },
    { when: 'tap', then: 'gift', need: '钥匙', gift: '珍珠' },
  ])
  const sim = new Director(s)
  const [fish, shell] = s.objects
  sim.tap(shell.id)
  sim.finishExploring()
  expect(sim.status).toBe('playing')
  expect(sim.bag.size).toBe(0)
  sim.tap(fish.id)
  sim.tap(fish.id)
  expect(sim.bag.size).toBe(1)
  sim.tap(shell.id)
  sim.finishExploring()
  expect(sim.status).toBe('won')
})
it('borrows prerequisites for single-scene testing only', () => {
  const s = rainbowStory()
  expect(previewBag(s, 0)).toEqual([])
  expect(previewBag(s, 1)).toEqual(['彩虹种子'])
  const alone = new Director(s.scenes[1])
  alone.tap(s.scenes[1].objects[0].id)
  expect(alone.unlocked).toBe(false)
  const test = new Director(s.scenes[1], previewBag(s, 1))
  test.tap(s.scenes[1].objects[0].id)
  expect(test.unlocked).toBe(true)
})
it('samples long hand-drawn strokes with bounded memory including repeated points', () => {
  const p = Array.from({ length: 500 }, (_, i) => ({ x: 20 + i / 12, y: 50 + 31 * Math.sin(i / 60) }))
  const line = resample([p[0], ...p, p[499]])
  expect(line.length).toBeLessThanOrEqual(36)
  expect(line.every(v => Number.isFinite(v.x) && Number.isFinite(v.y))).toBe(true)
  expect(resample([p[0], p[0]])).toEqual([])
})
it('each actor starts from its own last mark and rests while a partner moves', () => {
  const s = rainbowStory().scenes[2]
  const id = s.objects[0].id
  expect(anchor(s, 1)).toEqual({ x: s.objects[0].x, y: s.objects[0].y })
  expect(anchor(s, 2)).toEqual({ x: s.steps[0].x, y: s.steps[0].y })
  const time = s.steps[0].duration + 1.5
  expect(castPose(s, '', time).x).toBe(s.steps[0].x)
  expect(castPose(s, id, time).x).toBeGreaterThan(s.objects[0].x)
  expect(castPose(s, id, time + 2).x).toBe(s.steps[1].x)
})
