import { Check, Palette } from 'lucide-react'
import { looks, tints } from './clay'
import { accessories, expressions, shapes, type Recipe } from './doll'
import { keys, type Scene } from './story/model'
import { Backdrop } from './story/Stage'
import type { Sketch } from './sketch'
import './doll.css'

type Props = {
  recipe: Recipe
  change: (patch: Partial<Recipe>) => void
  picture: string
  original: string
  sketch: Sketch
  scene?: Scene
}
export function DollOptions({ recipe, change, picture, original, sketch, scene }: Props) {
  return (
    <div className="doll-workbench">
      <div className="doll-stage">
        {scene ? (
          <Backdrop still scene={scene} />
        ) : (
          <img className="doll-place" src="./art/set-forest.webp" alt="" />
        )}
        <span className="doll-shadow" />
        <img className="made-doll" src={picture} alt="舞台上的玩偶" />
        <span className="doll-caption">
          {shapes[recipe.kind]} · {expressions[recipe.expression]}
        </span>
      </div>
      <div className="doll-setup">
        <b>它更像谁？</b>
        <div className="animal-picks">
          {keys(shapes).map(k => (
            <button
              key={k}
              aria-label={shapes[k] + '造型'}
              aria-pressed={recipe.kind === k}
              title={shapes[k]}
              onClick={() => change({ kind: k })}
            >
              <img src={k === 'free' ? original : './art/' + k + '.webp'} alt="" />
              {k === 'free' ? '自创' : shapes[k]}
            </button>
          ))}
        </div>
        <div className="doll-tones">
          <button aria-pressed={recipe.colour === 'auto'} onClick={() => change({ colour: 'auto' })}>
            <Palette size={14} />
            {sketch.tint ? '原画配色' : '自动配色'}
          </button>
          {keys(tints).map(k => (
            <button
              key={k}
              aria-label={'玩偶' + looks[k]}
              title={looks[k]}
              aria-pressed={recipe.colour === k}
              onClick={() => change({ colour: k })}
              style={{ background: 'rgb(' + tints[k].join(',') + ')' }}
            >
              {recipe.colour === k && <Check size={16} />}
            </button>
          ))}
        </div>
        <div className="dress-up">
          <label>
            表情
            <select
              aria-label="玩偶表情"
              value={recipe.expression}
              onChange={e => change({ expression: e.target.value as Recipe['expression'] })}
            >
              {keys(expressions).map(k => (
                <option key={k} value={k}>
                  {expressions[k]}
                </option>
              ))}
            </select>
          </label>
          <label>
            配饰
            <select
              aria-label="玩偶配饰"
              value={recipe.accessory}
              onChange={e => change({ accessory: e.target.value as Recipe['accessory'] })}
            >
              {keys(accessories).map(k => (
                <option key={k} value={k}>
                  {accessories[k]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  )
}
