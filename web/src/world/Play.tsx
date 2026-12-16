import { useState } from 'react'
import { Scenery, Stage, type Pictures } from './Stage'
import { type Action, type WorldData, Simulator, ruleName } from './engine'
import './island.css'
import { Theater } from './story/Theater'
export function Play({
  world,
  pictures,
  title,
  embedded = false,
}: {
  world: WorldData
  pictures?: Pictures
  title: string
  embedded?: boolean
}) {
  const rules = world.rules
  const [sim, replace] = useState(() => new Simulator(world)),
    [speed, rate] = useState(1),
    [who, choose] = useState('momo')
  const [, redraw] = useState(0)
  if (world.mode === 'story' && world.story)
    return (
      <Theater
        story={world.story}
        actors={world.things}
        pictures={pictures}
        title={title}
        embedded={embedded}
      />
    )
  return (
    <div className={'universe stand ' + (embedded ? 'shared-world' : '')}>
      <Scenery theme={sim.theme} pics={pictures} />
      <div className="stand-head">
        <strong>{title}</strong>
        <button onClick={() => rate(speed ? 0 : 1)}>{speed ? '暂停' : '继续'}</button>
        <button onClick={() => replace(new Simulator(world))}>重新开始</button>
      </div>
      <div className="stage-zone">
        <Stage
          sim={sim}
          speed={speed}
          selected={who}
          choose={choose}
          refresh={() => redraw(t => t + 1)}
          pics={pictures}
        />
      </div>
      <div className="stand-controls">
        <p>{sim.warn || sim.log[0]?.message || '点一下岛上的伙伴，试试世界的法则。'}</p>
        <div>
          {(
            [
              ['candy', '糖果雨'],
              ['carrot', '胡萝卜'],
              ['home', '回家'],
              ['rain', '下雨'],
              ['mushroom', '蘑菇'],
              ['night', '夜晚'],
              ['day', '白天'],
            ] as [Action, string][]
          ).map(([id, name]) => (
            <button
              key={id}
              onClick={() => {
                sim.do(id, who)
                rate(1)
                redraw(t => t + 1)
              }}
            >
              {name}
            </button>
          ))}
          <details>
            <summary>法则之书</summary>
            {rules
              .filter(r => r.enabled)
              .map(r => (
                <button
                  key={r.id}
                  onClick={() => {
                    sim.execute(r)
                    rate(1)
                    redraw(t => t + 1)
                  }}
                >
                  {ruleName(r)}
                </button>
              ))}
          </details>
        </div>
      </div>
    </div>
  )
}
