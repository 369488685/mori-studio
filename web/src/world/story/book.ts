import { send } from '../../api'
import { download } from '../../state'
import type { Info } from '../../types'
import type { WorldData } from '../engine'
import type { Story } from './model'

export function storyWorld(story: Story): WorldData {
  return {
    mode: 'story',
    story,
    theme: 'spring',
    things: [{ id: 'momo', name: '团子', kind: 'momo', x: 49.5, y: 66.4 }],
    rules: [
      { id: 'a', target: 'momo', when: 'candy', then: 'grow', seconds: 10, enabled: true },
      { id: 'b', target: 'momo', when: 'tap', then: 'jump', seconds: 10, enabled: true },
    ],
  }
}

const format = 'mori-picture-book'
export function saveBook(title: string, world: WorldData) {
  const data = { format, version: 1, title, world: { ...world, mode: 'story' } }
  download(title + '.mori.json', new Blob([JSON.stringify(data)], { type: 'application/json' }))
}
export async function readBook(file: File) {
  if (file.size > 4000000) throw Error('绘本文件太大，请选择 4 MB 以内的 .mori.json 文件。')
  const data = await file.text()
  let doc
  try {
    doc = JSON.parse(data)
  } catch {
    throw Error('请打开从故事工坊保存的 .mori.json 绘本文件。')
  }
  if (
    doc?.format !== format ||
    doc.version !== 1 ||
    typeof doc.title !== 'string' ||
    doc.world?.mode !== 'story' ||
    !Array.isArray(doc.world.story?.scenes)
  )
    throw Error('未找到完整的绘本，请选择故事工坊导出的 .mori.json 文件。')
  // The active storage adapter validates the book before opening the new project.
  return { title: doc.title.slice(0, 60), world: doc.world as WorldData }
}
export function createBook(title: string, world: WorldData, template = 'book') {
  return send<Info>('/projects', { kind: 'world', template, title, world })
}
