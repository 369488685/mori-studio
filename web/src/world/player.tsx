// Standalone player compiled once, then packed with data and art on export.
import { createRoot } from 'react-dom/client'
import { Play } from './Play'

import { type WorldData, type Rule } from './engine'
const spec = JSON.parse(document.getElementById('island-config')!.textContent!)
const rules: Rule[] = []
declare function rulesForIsland(
  cb: (
    when: Rule['when'],
    then: Rule['then'],
    target: string,
    seconds: number,
    id: string,
    enabled: boolean,
  ) => void,
): void
rulesForIsland((when, then, target, seconds, id, enabled) =>
  rules.push({ when, then, target, seconds, id, enabled }),
)
const world: WorldData = { ...spec.world, rules }
createRoot(document.getElementById('root')!).render(
  <Play world={world} pictures={spec.pictures} title={document.title} />,
)
