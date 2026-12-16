import { it, expect, describe } from 'vitest'
import { compose, reviseScene, spokenRule } from './language'
import { extend, connections, duplicate, connect, lastStop } from './paths'
import { inspiration, patterns } from './inspiration'
import { blank, fromOutline, validOrder } from './author'
import { biomes, keys } from './model'
import { planet, planetNames } from './landscape'
import { postman } from './postman'
import { Director, essential } from './director'
import { warning } from './magic'

const build = () => fromOutline(postman, 'momo')
const one = () => ({ scenes: [blank('momo')] })
describe('a director chooses the route', () => {
  it('keeps separate endings independent after adding new pages and duplicating the start', () => {
    const s = build()
    const more = one()
    const joined = extend(s, more, lastStop(s, 1))
    expect(joined.scenes[1].exits[0].to).toBe(more.scenes[0].id)
    expect(joined.scenes[2].exits[0].to).toBe('end')
    expect(s.scenes[1].exits[0].to).toBe('end')
    const copy = duplicate(joined, 0)
    expect(connections(copy).missing).toBe(0)
    expect(copy.scenes[1].exits).toEqual(s.scenes[0].exits)
    const branch = extend(s, one(), 1, true)
    expect(connections(branch).missing).toBe(0)
    expect(branch.scenes[1].exits).toHaveLength(2)
    expect(branch.scenes[2].exits[0].to).toBe('end')
  })
  it('makes dangling scenes visible and reconnects them', () => {
    const data = build()
    data.scenes[0].exits.pop()
    expect(connections(data).missing).toBe(1)
    expect(connections(connect(data, 1, 2)).missing).toBe(0)
    expect(connect(data, 2, 0)).toBe(data)
  })
  it('keeps quoted lines literal and applies revisions narrowly', () => {
    const s = compose('在森林跳舞，说“去海底找星星，然后回家，或者去月球！”', 'momo', [], 'paper')
    expect(s.scenes).toHaveLength(1)
    expect(s.scenes[0].mode).toBe('movie')
    expect(s.scenes[0].steps.at(-1)?.line).toBe('去海底找星星，然后回家，或者去月球！')
    const old = s.scenes[0]
    expect(reviseScene(old, '结局改成月亮终于睡着了！', [])).toEqual({ ...old, finish: '月亮终于睡着了！' })
    expect(reviseScene(old, '旁白改成去雪地找两颗星星', [])).toEqual({ ...old, intro: '去雪地找两颗星星' })
  })
  it('makes two or three paths and extracts a delayed condition', () => {
    const s = compose(
      '在森林找三颗星星，当收到第二颗就下雪。然后去海边跳舞，或者去雪地找雪人，或者去小镇散步。',
      'momo',
      [],
      'paper',
    )
    expect(s.scenes.length).toBe(4)
    expect(s.scenes[0]).toMatchObject({
      weather: 'clear',
      target: 3,
      magic: [{ when: 'score', n: 2, then: 'weather', sky: 'snow' }],
    })
    expect(connections(s).ends).toEqual([1, 2, 3])
    expect(s.scenes[0].exits.map(e => e.label)).toEqual(['去海边跳舞', '去雪地找雪人', '去小镇散步'])
    expect(spokenRule('当碰到小鱼就说“你好”', s.scenes[0], [])).toBeUndefined()
    expect(spokenRule('当收到第5颗星星就变大', s.scenes[0], [])).toMatchObject({
      when: 'score',
      n: 5,
      then: 'grow',
    })
    expect(spokenRule('过了3秒就下雪', s.scenes[0], [])).toMatchObject({
      when: 'time',
      n: 3,
      then: 'weather',
      sky: 'snow',
    })
  })
  it('mixes tracks, environments and game modes without isolating the ending', () => {
    for (const style of keys(patterns))
      for (let repeat = 0; repeat < 80; repeat++) {
        const story = inspiration('momo', 'forest', style)
        const c = connections(story)
        expect(c.missing).toBe(0)
        expect(c.ends.length).toBeGreaterThan(0)
        expect(validOrder(story.scenes)).toBe(true)
        expect(new Set(story.scenes.map(s => s.place)).size).toBe(story.scenes.length)
        expect(story.scenes.every(s => !essential(s) && s.place !== 'forest')).toBe(true)
        for (const s of story.scenes) {
          expect(s.magic?.length).toBeGreaterThan(0)
          for (const rule of s.magic!) {
            expect(warning(s, rule)).toBe('')
            if (rule.object) expect(s.objects.some(o => o.id === rule.object)).toBe(true)
          }
        }
        if (style === 'film') expect(story.scenes.every(s => s.mode === 'movie')).toBe(true)
        if (style === 'join') expect(c.ends).toEqual([3])
      }
  })
  it('leaves the regular ending open without a stamp and discovers the secret route with it', () => {
    const book = inspiration('my-drawing', 'ocean', 'secret')
    const [start, station, regular, secret] = book.scenes
    expect(connections(book).ends).toEqual([2, 3])
    const sim = new Director(start)
    sim.tap(start.objects[1].id)
    expect(sim.unlocked).toBe(false)
    sim.tap(start.objects[0].id)
    expect(sim.unlocked).toBe(true)
    const noStamp = new Director(station, [...sim.bag])
    noStamp.tap(station.objects[0].id)
    expect(noStamp.status).toBe('playing')
    expect(noStamp.passage).toBe('')
    noStamp.finishExploring()
    expect(noStamp.status).toBe('won')
    expect(station.exits[0].to).toBe(regular.id)
    sim.tap(start.objects[1].id)
    const stamped = new Director(station, [...sim.bag])
    stamped.tap(station.objects[0].id)
    expect(stamped.status).toBe('won')
    expect(stamped.passage).toBe(secret.id)
    expect(book.scenes.every(s => s.hero === 'my-drawing')).toBe(true)
  })
  it('casts named actors, distinguishes the hero, and keeps stage directions inside quotes literal', () => {
    const s = compose(
      '在海底，小鱼游到左边说“右边有一颗星星，等20秒！”，我转圈说“好呀！”，小鱼跳舞，蓝蓝飞到右边。',
      'momo',
      [{ kind: 'doodle', name: '蓝蓝', id: 'blue', x: 43, y: 31 }],
      'paper',
    ).scenes[0]
    expect(s.objects.map(o => o.source)).toEqual(['fish', '@blue'])
    expect(s.steps[1]).toMatchObject({
      actor: s.objects[0].id,
      pose: 'glide',
      x: 19,
      duration: 3,
      line: '右边有一颗星星，等20秒！',
    })
    expect(s.steps[2].actor).toBeUndefined()
    expect(s.steps[2].pose).toBe('spin')
    expect(s.steps[3].actor).toBe(s.objects[0].id)
    expect(s.steps[4]).toMatchObject({ actor: s.objects[1].id, pose: 'glide', x: 81 })
    const updated = reviseScene(s, '小鱼说“你好”，我说“我们去森林吧”', [])
    expect(updated.steps[0]).toMatchObject({ actor: s.objects[0].id, line: '你好' })
    expect(updated.steps[1].actor).toBeUndefined()
    expect(updated.place).toBe('ocean')
    expect(s.steps).toHaveLength(5)
  })
  it('keeps a named landscape and a short choice even when the branch contains dialogue', () => {
    const story = compose(
      '在云海浮岛找两颗星星。然后去星环天际，我说‘来找我吧，或者去海底！’。或者去珊瑚花园，小鱼游到左边。',
      'momo',
      [],
      'paper',
    )
    expect(story.scenes.map(s => s.biome)).toEqual(['isles', 'rings', 'reef'])
    expect(story.scenes[0].exits.map(e => e.label)).toEqual(['去星环天际', '去珊瑚花园'])
    expect(story.scenes[1].steps.at(-1)?.line).toBe('来找我吧，或者去海底！')
    const earlier = planet(27)
    const views = new Set<string>()
    for (const key of keys(biomes))
      for (const i of planetNames.keys()) {
        const svg = planet(i, key)
        expect(svg).toContain('data:image/svg+xml')
        expect(svg).not.toMatch(/NaN|undefined|Infinity/)
        expect(planet(i + 6, key)).not.toBe(svg)
        views.add(svg)
      }
    expect(views.size).toBe(24)
    expect(planet(27, 'valley')).toBe(earlier)
  })
})
