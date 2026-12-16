import { describe, expect, it } from 'vitest'
import { compose, reviseScene } from './language'
import {
  blank,
  changeMode,
  fromOutline,
  makeScene,
  piece,
  randomScene,
  removeScene,
  step,
  surprise,
  validOrder,
} from './author'
import { Director, essential, sample } from './director'
import { keys, modes, places, routes, type Magic, type Scene } from './model'
import { warning } from './magic'
const rule = (over: Partial<Magic>): Magic => ({
  id: 'r',
  when: 'begin',
  then: 'grow',
  enabled: true,
  n: 1,
  sky: 'rain',
  line: '你好',
  ...over,
})
const scene = (part: Partial<Scene> = {}): Scene => ({ ...blank('momo', 'ocean'), ...part })
describe('child-led authorship', () => {
  it('compiles Chinese, counts and actions into ordered scenes, without a model', () => {
    const list = compose(
      '小猫先在森林躲雨，接住五颗星星就变大。然后潜到海底找两颗珍珠，最后飞到月球跳舞，说“晚安”',
      'me',
      [],
      'ocean',
    ).scenes
    expect(list.map(s => s.place)).toEqual(['forest', 'ocean', 'space'])
    expect(list.map(s => s.mode)).toEqual(['catch', 'find', 'movie'])
    expect(list[0].target).toBe(5)
    expect(list[0].effect).toBe('grow')
    expect(list[0].objects.some(o => o.source === 'drop' && o.role === 'danger')).toBe(true)
    expect(list[0].objects.some(o => o.source === 'star' && o.role === 'prize')).toBe(true)
    expect(list[1].objects.filter(o => o.source === 'pearl')).toHaveLength(2)
    expect(list[2].steps.at(-1)?.line).toBe('晚安')
  })
  it('preserves unknown ideas as author-written dialogue and custom actors as props', () => {
    const text = '很远很远的地方有一只会说风语的猫'
    const data = compose(
      text + '\n在荒野中找到三个泡芙',
      'a',
      [{ kind: 'doodle', name: '泡芙', id: 'puff', x: 10, y: 21 }],
      'paper',
    )
    expect(data.scenes[0].steps[0].line).toBe(text)
    expect(data.scenes[1].objects.filter(o => o.source === '@puff')).toHaveLength(3)
  })
  it('does not risk silent replacement of an old story on unsupported revisions', () => {
    const s = scene({})
    expect(() => reviseScene(s, '马卡龙', [])).toThrow()
    const game = reviseScene(s, '换到雪地，接住6颗宝石，生命值为两条命', [])
    expect(game).toMatchObject({ mode: 'catch', target: 6, place: 'snow', lives: 2 })
    expect(game.objects.find(o => o.role === 'prize')?.source).toBe('gem')
    expect(s.mode).toBe('movie')
  })
  it('constructs complete branches and generated goals for every biome and game', () => {
    for (const place of keys(places))
      for (const mode of keys(modes)) {
        const s = makeScene('d', place, mode)
        expect(essential(s)).toBe('')
        const variant = randomScene('d', place)
        expect(variant.place).not.toBe(place)
      }
    for (let j = 0; j < 80; j++) {
      const draft = surprise('me')
      const [first, a, b] = draft.scenes
      expect(new Set(draft.scenes.map(p => p.place)).size).toBe(3)
      expect(validOrder(draft.scenes)).toBe(true)
      expect(routes(draft, 0).map(r => r.to)).toEqual([a.id, b.id])
      expect(routes(draft, 1)[0].to).toBe('end')
      expect(routes(draft, 2)).toHaveLength(0)
      expect(validOrder([b, first, a])).toBe(false)
      const removed = removeScene(draft, b.id)
      expect(removed.scenes[0].exits).toHaveLength(1)
      expect(validOrder(removed.scenes)).toBe(true)
    }
  })
  it('turns model-proposed numeric destinations into self-contained ids', () => {
    const entry = {
      title: '月球',
      intro: '云',
      finish: '晴',
      place: 'space',
      mode: 'movie',
      weather: 'spark',
      prize: 'gem',
      danger: null,
      friend: null,
      target: 4,
      seconds: 7,
      effect: 'hearts',
      steps: [step()],
      choices: [],
    } as const
    const draft = fromOutline(
      {
        scenes: [
          { ...entry, mode: 'find', steps: [], choices: [{ label: '飞', to: 2 }] },
          { ...entry, steps: [], choices: [] },
        ],
      },
      'd',
    )
    expect(draft.scenes[0].exits[0].to).toBe(draft.scenes[1].id)
    expect(draft.scenes[0].objects).toHaveLength(4)
    expect(draft.scenes[1].steps).toHaveLength(1)
  })
})
describe('portable director', () => {
  it('replays movements deterministically with arbitrary tick sizes', () => {
    const set = makeScene('momo', 'snow', 'dodge')
    const a = new Director(set),
      b = new Director(set)
    a.tick(3)
    for (let j = 0; j < 120; j++) b.tick(0.025)
    expect(b.bodies).toEqual(a.bodies)
    expect(a.time).toBeCloseTo(b.time, 5)
    expect(a.bodies.length).toBeGreaterThan(1)
  })
  it('tracks scores, counts actual overlaps and respawns until a custom goal', () => {
    const s = scene({
      mode: 'find',
      target: 5,
      objects: [piece('prize', 'star', { x: 55, y: 45 })],
      effect: 'grow',
      magic: [rule({ when: 'score', then: 'weather', n: 2, sky: 'snow' })],
    })
    const before = JSON.stringify(s)
    const d = new Director(s)
    for (let j = 1; j <= 5; j++) {
      d.aimAt(d.bodies[0])
      d.tick(3)
      expect(d.score).toBe(j)
      if (j === 2) expect(d.sky).toBe('snow')
    }
    expect(d.activated).toHaveLength(1)
    expect(d.status).toBe('won')
    expect(d.scale).toBeGreaterThan(1)
    expect(JSON.stringify(s)).toBe(before)
  })
  it('uses real collisions for survival, temporary protection and loss', () => {
    const s = scene({
      mode: 'find',
      objects: [piece('danger', 'drop', { x: 32, y: 70 }), piece('prize', 'star', { x: 91, y: 19 })],
      lives: 1,
    })
    const d = new Director(s)
    d.tick(0.1)
    expect(d.status).toBe('lost')
    expect(d.hp).toBe(0)
    const protectedActor = new Director({ ...s, magic: [rule({ then: 'shield' })] })
    protectedActor.tick(2)
    expect(protectedActor.hp).toBe(1)
    protectedActor.tick(2.3)
    expect(protectedActor.status).toBe('lost')
    const dodge = new Director({ ...changeMode(s, 'dodge'), lives: 9, seconds: 5 })
    dodge.tick(5.2)
    expect(dodge.status).toBe('won')
  })
  it('wins by catching a falling item and restarts from the same seed', () => {
    const s = scene({
      mode: 'catch',
      target: 1,
      start: { x: 66, y: 79 },
      objects: [piece('prize', 'apple', { x: 66, y: 60 })],
    })
    const d = new Director(s)
    d.tick(5)
    expect(d.status).toBe('won')
    expect(d.score).toBe(1)
    expect(new Director(s).score).toBe(0)
  })
  it('uses exactly the named friend to open an optional portal and ignores disabled rules', () => {
    const friend = piece('friend', '@drawing', { x: 77, y: 70 })
    const s = scene({
      mode: 'find',
      objects: [friend, piece('friend', 'rocket', { x: 52, y: 70 }), piece('prize', 'pearl', { x: 90, y: 16 })],
      magic: [
        rule({ when: 'meet', object: friend.id, then: 'portal', to: 'later' }),
        rule({ id: 'z', enabled: false, then: 'finish' }),
      ],
    })
    const d = new Director(s)
    d.aimAt({ x: 52, y: 70 })
    d.tick(0.67)
    expect(d.status).toBe('playing')
    d.aimAt(friend)
    d.tick(0.7)
    expect(d.status).toBe('won')
    expect(d.passage).toBe('later')
  })
  it('plays the staged animation and lets the script affect the same world', () => {
    const s = scene({
      steps: [step('jump', '来吧！', 41, 66), step('dance', '太好啦！', 76, 53)],
      magic: [rule({ when: 'beat', then: 'weather', sky: 'night', n: 2 })],
    })
    expect(sample(s, 1.5).y).toBeLessThan(52)
    expect(warning(s, rule({ when: 'score', n: 2 }))).toBeTruthy()
    const d = new Director(s)
    d.tick(3.4)
    expect(d.frame.line).toBe('太好啦！')
    expect(d.sky).toBe('night')
    d.tick(3)
    expect(d.status).toBe('won')
    expect(d.frame.x).toBeCloseTo(76)
  })
})
