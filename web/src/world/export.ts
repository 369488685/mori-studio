import type { WorldData } from './engine'
import { generateRules } from './engine'
import player from '../generated/player.txt?raw'
import style from './island.css?raw'
import stage from './story/stage.css?raw'
import theater from './story/theater.css?raw'
import { download } from '../state'
export async function exportIsland(title: string, world: WorldData) {
  const pictures: Record<string, string> = {}
  const story = world.mode === 'story' ? world.story : null
  const assets = story
    ? Array.from(
        new Set([
          'star',
          'heart',
          'momo',
          ...story.scenes.flatMap(s => [
            ...(s.place === 'paper' || s.place === 'dream' ? [] : ['set-' + s.place]),
            ...(s.finale?.action === 'home' ? ['hut'] : []),
            ...(s.finale?.place && !['paper', 'dream'].includes(s.finale.place)
              ? ['set-' + s.finale.place]
              : []),
            ...s.objects.filter(o => !o.source.startsWith('@')).map(o => o.source),
          ]),
        ]),
      )
    : [
        'island',
        'momo',
        'carrot',
        'candy',
        'star',
        'puff',
        'tree1',
        'tree2',
        'tree4',
        'hut',
        'mushroom',
        'flowers',
      ]
  await Promise.all(
    assets.map(async name => {
      const r = await fetch('./art/' + name + '.webp')
      if (!r.ok) throw Error('部分场景素材无法载入。')
      const buf = new Uint8Array(await r.arrayBuffer())
      let str = ''
      for (let i = 0; i < buf.length; i += 16000) str += String.fromCharCode(...buf.subarray(i, i + 16000))
      pictures[name] = 'data:image/webp;base64,' + btoa(str)
    }),
  )
  const used = new Set(
    story?.scenes.flatMap(s => [
      s.hero,
      ...s.objects.filter(o => o.source.startsWith('@')).map(o => o.source.slice(1)),
    ]),
  )
  const things = world.things.filter(t => !story || used.has(t.id)).map(({ original: _original, ...t }) => t)
  const conf = JSON.stringify({
    world: { theme: world.theme, things, mode: world.mode, story },
    pictures,
  }).replace(/</g, '\\u003c')
  const source =
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
    title.replace(/[<&]/g, '') +
    ' · Mori</title><style>' +
    (story ? stage + theater : style) +
    '</style></head><body style="margin:0"><div id="root"></div><script type="application/json" id="island-config">' +
    conf +
    '</script><script>' +
    generateRules(story ? { ...world, rules: [] } : world) +
    '</script><script>' +
    player.replace(/<\/script/gi, '<\\/script') +
    '</script></body></html>'
  download(title + '.html', new Blob([source], { type: 'text/html;charset=UTF-8' }))
}
