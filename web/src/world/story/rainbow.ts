import { blank, piece, step } from './author'
import { newId } from '../engine'
import type { Magic, Scene, Story } from './model'

export function rainbowStory(hero = 'momo'): Story {
  const scene = (title: string, setting: Scene['place'], intro: string, finish: string): Scene => ({
    ...blank(hero, setting),
    title,
    intro,
    finish,
    mode: 'explore',
    start: { x: 49, y: 71 },
  })
  const shore = scene(
    '被锁住的夏天',
    'shore',
    '海浪把夏天锁进了贝壳。点点贝壳，再去问问它的小鱼朋友吧！',
    '贝壳打开了！带着彩虹种子去沙漠，让那里也下一场雨吧。',
  )
  const dunes = scene(
    '沙漠的小花园',
    'desert',
    '云朵答应帮你浇水。点点云朵，看看背包里的种子会开什么花。',
    '第一朵彩虹花开了。它把小小的愿望送上天空。',
  )
  const party = scene(
    '彩虹花的约定',
    'town',
    '彩虹花坐着风，去小镇赴约。',
    '每当有人许愿，沙漠里就会多开一朵花。',
  )
  const shell = { ...piece('friend', 'shell', { x: 27, y: 60 }), size: 19, line: '我需要一把钥匙' }
  const fish = { ...piece('friend', 'fish', { x: 73, y: 38 }), size: 20, line: '找我呀！' }
  const cloud = { ...piece('friend', 'puff', { x: 39, y: 29 }), size: 19, line: '给我一颗种子' }
  const tap = (object: string, then: Magic['then'], part: Partial<Magic> = {}): Magic => ({
    id: newId(),
    object,
    when: 'tap',
    then,
    n: 1,
    sky: 'rain',
    line: '',
    enabled: true,
    ...part,
  })
  shore.objects = [shell, fish]
  shore.goal = '彩虹种子'
  shore.magic = [
    tap(fish.id, 'gift', { gift: '海浪钥匙' }),
    tap(shell.id, 'gift', { gift: '彩虹种子', need: '海浪钥匙' }),
    tap(shell.id, 'rainbow', { need: '海浪钥匙' }),
  ]
  dunes.objects = [cloud, { ...piece('decoration', 'flowers', { x: 69, y: 72 }), size: 18 }]
  dunes.magic = [
    tap(cloud.id, 'weather', { need: '彩虹种子' }),
    tap(cloud.id, 'gift', { need: '彩虹种子', gift: '彩虹花' }),
    tap(cloud.id, 'rainbow', { need: '彩虹种子' }),
  ]
  dunes.goal = '彩虹花'
  party.mode = 'movie'
  party.start = { x: 19, y: 72 }
  party.objects = [{ ...piece('friend', 'flowers', { x: 70, y: 63 }), size: 22, line: '谢谢你带我回家！' }]
  party.steps = [
    {
      ...step('glide', '快看！彩虹花开了！', 68, 56),
      path: [
        { x: 26, y: 45 },
        { x: 39, y: 26 },
        { x: 53, y: 32 },
      ],
    },
    { ...step('jump', '谢谢你带我回家！', 79, 60), actor: party.objects[0].id },
    step('dance', '明天，我还要种下更多愿望。', 49, 69),
  ]
  party.magic = [
    { id: newId(), when: 'beat', n: 1, then: 'rainbow', need: '彩虹花', enabled: true, sky: 'clear', line: '' },
  ]
  return { scenes: [shore, dunes, party] }
}
