import {
  Simulator,
  type Action,
  type Rule,
  type WorldData,
  type Trigger,
  type Actor,
  ruleName,
  newId,
} from './engine'

export type Experiment = 'door' | 'rain' | 'custom'
export const experiments: { id: Experiment; title: string; description: string; pic: string }[] = [
  { id: 'door', title: '小兔回家', description: '吃了糖果再吃萝卜，门还会卡住吗？', pic: 'hut' },
  { id: 'rain', title: '下不完的雨', description: '如果飞到云朵上又会下雨，接下来呢？', pic: 'puff' },
  { id: 'custom', title: '我的法则', description: '选择一条法则，看看打开和关掉它有什么不同。', pic: 'star' },
]

export type Snapshot = {
  at: number
  actor: Actor
  weather: string
  rainbow: boolean
  theme: string
  log: string
  hits: number
  cycle: boolean
  flight: boolean
  leap: boolean
  item: string
}
export type ExperimentWorld = { world: WorldData; focus: string; rule: Rule; list: Rule[] }
const plan: Record<Exclude<Experiment, 'custom'>, [Trigger, Action][]> = {
  door: [
    ['candy', 'grow'],
    ['carrot', 'shrink'],
  ],
  rain: [
    ['rain', 'mushroom'],
    ['mushroom', 'wings'],
    ['cloud', 'rain'],
  ],
}
export function prepare(
  world: WorldData,
  selected: string,
  experiment: Experiment,
  customId?: string,
): ExperimentWorld {
  const chosen = world.rules.find(r => r.id === customId) || world.rules[0]
  const focus = experiment === 'custom' ? chosen?.target || selected : selected
  const proposed =
    experiment === 'custom'
      ? chosen
        ? [chosen]
        : []
      : plan[experiment].map(
          ([when, then]) =>
            world.rules.find(r => r.when === when && r.then === then && r.target === focus) || {
              when,
              then,
              target: focus,
              seconds: 10,
              id: newId(),
              enabled: true,
            },
        )
  const list = proposed.map(r => ({ ...r, enabled: true }))
  const experimentRules =
    experiment === 'custom' ? world.rules.map(r => (r.id === chosen?.id ? { ...r, enabled: true } : r)) : list
  return { world: { ...world, rules: experimentRules }, focus, rule: list.at(-1)!, list }
}
export function runTrial(set: ExperimentWorld, experiment: Experiment, enabled: boolean): Snapshot[] {
  const { focus, rule, world } = set
  let seed = 543
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const sim = new Simulator(
    { ...world, rules: world.rules.map(r => (r.id === rule.id ? { ...r, enabled } : r)) },
    rand,
  )
  let log = '准备好啦',
    hits = 0,
    cycle = false,
    previous: typeof sim.log = []
  const shots: Snapshot[] = []
  const interval = experiment === 'custom' && rule.when === 'timer' ? rule.seconds : 0
  const limit = experiment === 'rain' ? 16 : experiment === 'door' ? 5.5 : interval ? interval + 0.8 : 4
  function take(at: number) {
    if (sim.log !== previous || (!at && sim.log.length)) {
      const unseen = previous[0] ? sim.log.indexOf(previous[0]) : -1
      const fresh = unseen === -1 ? sim.log : sim.log.slice(0, unseen)
      hits += fresh.filter(row => row.rule === rule.id).length
      log = sim.log[0]?.message || log
      previous = sim.log
    }
    const a = sim.actors[focus]
    cycle = cycle || sim.warn.includes('绕圈')
    const item = sim.effects.find(e => e.auto && sim.clock >= e.start)
    shots.push({
      at,
      actor: { ...a },
      weather: sim.weather,
      rainbow: sim.clock - sim.rainbow < 7,
      theme: sim.theme,
      log,
      hits,
      cycle,
      flight: sim.clock - a.flight < 3.6,
      leap: sim.clock - a.leap < 0.6,
      item: item?.type || '',
    })
  }
  if (experiment === 'door') {
    sim.do('candy', focus)
    log = '一颗糖果落下来了'
  }
  if (experiment === 'rain') {
    sim.do('rain', focus)
    log = '开始下雨啦'
  }
  if (experiment === 'custom' && rule.when !== 'timer' && rule.when !== 'now') {
    sim.trigger(rule.when, focus)
    log = '触发了「' + ruleName(rule).split(' → ')[0] + '」'
  }
  take(0)
  for (let i = 1; i <= Math.ceil(limit * 10); i++) {
    if (experiment === 'door' && i === 22) {
      sim.do('carrot', focus)
      log = '尝一口胡萝卜'
    }
    if (experiment === 'door' && i === 42) sim.do('home', focus)
    sim.tick(0.1)
    take(i / 10)
  }
  return shots
}
export function trialOutcome(s: Snapshot, kind: Experiment) {
  if (kind === 'door') return s.actor.won ? '顺利到家！' : '门太小，进不去'
  if (kind === 'rain') return s.hits >= 2 ? '又下起雨了！' : '雨慢慢停了'
  return s.hits ? '这条法则触发 ' + s.hits + ' 次' : '没有触发这条法则'
}
export function applyTrial(world: WorldData, set: ExperimentWorld, enabled: boolean) {
  const updates = set.list.map(r => (r.id === set.rule.id ? { ...r, enabled } : r))
  const rules = world.rules.map(r => updates.find(u => u.id === r.id) || r)
  for (const r of updates) if (!world.rules.some(o => o.id === r.id)) rules.push(r)
  return { ...world, rules }
}
