import { distance } from './director'
import { type Point } from './model'

export function resample(stroke: Point[]): Point[] {
  const offsets = [0]
  for (let i = 1; i < stroke.length; i++) offsets.push(offsets[i - 1] + distance(stroke[i - 1], stroke[i]))
  const length = offsets.at(-1)!
  if (length < 1) return []
  let index = 1
  const parts = Math.min(37, Math.max(3, Math.ceil(length / 2)))
  const path: Point[] = []
  for (let j = 1; j < parts; j++) {
    const stop = (length * j) / parts
    while (index < stroke.length - 1 && offsets[index] < stop) index++
    const p = (stop - offsets[index - 1]) / (offsets[index] - offsets[index - 1])
    const a = stroke[index - 1],
      b = stroke[index]
    path.push({
      x: Math.round((a.x + (b.x - a.x) * p) * 10) / 10,
      y: Math.round((a.y + (b.y - a.y) * p) * 10) / 10,
    })
  }
  return path
}
