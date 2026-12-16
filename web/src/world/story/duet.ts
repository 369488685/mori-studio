import { crop, loadInk } from '../clay'
import { dollPicture, type Recipe } from '../doll'
import { readSketch } from '../sketch'
import type { Thing } from '../engine'
import { blank } from './author'
import { storyWorld } from './book'
import { planPlot } from './plot'

/** The example goes through the same ink, modelling and plot pipeline as
 * a new drawing. Its source is an original, editable practice sketch. */
export async function duet() {
  const c = document.createElement('canvas')
  c.width = c.height = 336
  const pen = c.getContext('2d')!
  pen.strokeStyle = '#382f54'
  pen.lineWidth = 11
  pen.lineJoin = 'round'
  pen.lineCap = 'round'
  pen.stroke(
    new Path2D('M 57 122 L 55 31 L 122 74 Q 164 60 208 72 L 276 26 L 273 124 C 348 357 6 352 57 122 Z'),
  )
  pen.stroke(new Path2D('M 151 175 L 163 182 L 175 174 M 138 210 Q 162 234 193 207'))
  pen.lineWidth = 19
  pen.stroke(new Path2D('M 110 133 L 109 149 M 214 130 L 214 146'))
  const original = crop(c)!
  const recipe: Recipe = { kind: 'kitten', colour: 'auto', expression: 'wink', accessory: 'bow' }
  const hero: Thing = {
    id: 'dot',
    kind: 'doodle',
    name: '小点点',
    x: 30,
    y: 71,
    original,
    look: 'doll',
    doll: recipe,
    image: dollPicture(readSketch(await loadInk(original)), recipe),
  }
  const start = {
    ...blank(hero.id, 'candy'),
    title: '小点点的新朋友',
    start: { x: 19, y: 72 },
    intro: '遇到一只可爱的小白兔',
    finish: '手拉手回家',
  }
  const world = storyWorld({ scenes: [planPlot(start, [hero]).scene] })
  world.things.push(hero)
  return world
}
