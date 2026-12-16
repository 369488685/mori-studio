import { describe, it, expect } from 'vitest'
import { Simulator, type Rule, type WorldData, generateRules, onLand } from './engine'
import { applyTrial, prepare, runTrial } from './experiments'
function start(): WorldData {
  return {
    theme: 'spring',
    rules: [{ id: 'eat', when: 'candy', then: 'grow', seconds: 10, enabled: true, target: 'momo' }],
    things: [{ id: 'momo', kind: 'momo', name: '团子', x: 50, y: 65 }],
  }
}
function step(sim: Simulator, seconds: number) {
  for (let i = 0; i < seconds * 20; i++) sim.tick(0.05)
}
describe('rule evaluation', () => {
  it('sends the character back to the door after a new rule', () => {
    const w = start(),
      s = new Simulator(w)
    s.do('candy')
    step(s, 2)
    expect(s.actors.momo.size).toBeCloseTo(1.42)
    s.do('home')
    expect(s.actors.momo.blocked).toBe(true)
    s.update(applyTrial(w, prepare(w, 'momo', 'door'), true))
    expect(s.actors.momo.blocked).toBe(true)
    s.do('carrot')
    step(s, 1.2)
    s.do('home')
    expect(s.actors.momo.won).toBe(true)
    expect(s.actors.momo.size).toBeCloseTo(0.94)
  })
  it('preserves individual actor targets, removes pending events and resets clocks on edits', () => {
    const world = start()
    world.things.push({ ...world.things[0], kind: 'doodle', id: 'friend' })
    world.rules.push({ id: 't', when: 'timer', then: 'grow', target: 'friend', seconds: 3, enabled: true })
    const sim = new Simulator(world)
    step(sim, 2.9)
    expect(sim.actors.friend.size).toBe(1)
    step(sim, 0.25)
    expect(sim.actors.momo.size).toBe(1)
    expect(sim.actors.friend.size).toBeGreaterThan(1)
    sim.do('candy', 'friend')
    sim.update(start())
    expect(sim.effects).toHaveLength(0)
    expect(sim.pending).toHaveLength(0)
    step(sim, 6)
    expect(sim.actors.friend).toBeUndefined()
  })
  it('stops a causal loop while allowing new interactions', () => {
    const w = start()
    const s = new Simulator(prepare(w, 'momo', 'rain').world)
    s.do('rain')
    step(s, 19)
    expect(s.warn).toContain('绕圈')
    expect(s.pending.length).toBe(0)
    expect(s.effects.length).toBeLessThanOrEqual(125)
    s.do('jump')
    expect(s.warn).toBe('')
  })
  it('does not run disabled rules and emits actual registration source', () => {
    const w = start()
    w.rules[0].enabled = false
    const s = new Simulator(w)
    s.trigger('candy')
    expect(s.actors.momo.size).toBe(1)
    expect(generateRules(w)).toContain('on("candy", "grow", "momo", 10, "eat", false)')
    expect(onLand(52, 50)).toBe(true)
    expect(onLand(1, 0)).toBe(false)
  })
})
describe('parallel experiments', () => {
  it('keeps original data unchanged, and replays trial frames deterministically', () => {
    const w = start()
    const set = prepare(w, 'momo', 'door')
    expect(runTrial(set, 'door', false).at(-1)?.actor.blocked).toBe(true)
    expect(runTrial(set, 'door', true).at(-1)?.actor.won).toBe(true)
    expect(runTrial(set, 'door', true)).toEqual(runTrial(set, 'door', true))
    expect(w).toEqual(start())
    expect(applyTrial(w, set, true).rules).toHaveLength(2)
  })
  it('distinguishes a repeated cloud event from a single shower', () => {
    const w = start()
    const set = prepare(w, 'momo', 'rain')
    expect(runTrial(set, 'rain', false).at(-1)?.hits).toBe(0)
    expect(runTrial(set, 'rain', true).at(-1)?.hits).toBeGreaterThan(1)
  })
  it.each(['timer', 'now', 'candy'] as Rule['when'][])('supports custom %s rules', trigger => {
    const w = start()
    w.rules[0] = { ...w.rules[0], when: trigger, seconds: 40, enabled: false }
    const set = prepare(w, 'momo', 'custom', 'eat')
    expect(runTrial(set, 'custom', true).at(-1)?.hits).toBe(1)
    expect(runTrial(set, 'custom', false).at(-1)?.hits).toBe(0)
    expect(w.rules[0].enabled).toBe(false)
  })
})
