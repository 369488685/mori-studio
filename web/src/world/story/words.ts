import {
  animals,
  items,
  keys,
  type Biome,
  type Effect,
  type Game,
  type Pose,
  type Setting,
  type Sky,
  type Source,
} from './model'
import type { Thing } from '../engine'
type Lexicon<T> = [RegExp, T][]
const terrainWords: Lexicon<Biome> = [
  [/云海浮岛|浮空岛|天空岛|漂浮岛|空中花园|云上小岛/, 'isles'],
  [/星环天际|星环|带光环的星球|行星环/, 'rings'],
  [/珊瑚花园|海底花园|珊瑚礁|海藻森林/, 'reef'],
  [/山谷湖畔|山间湖泊|湖畔|湖边/, 'valley'],
]
export const where: Lexicon<Setting> = [
  ...terrainWords.map(([pattern]) => [pattern, 'dream'] as [RegExp, Setting]),
  [/幻想星球|奇幻世界|梦境|仙境|梦里|奇幻星球/, 'dream'],
  [/太空|星空|月亮|宇宙|月球|星际|火星|星球|银河|星河|外星/, 'space'],
  [/海底|深海|海洋|水下|大海|水族|海里|潜水|水底|水晶宫/, 'ocean'],
  [/海岸|海边|沙滩|海滩|灯塔|海岛|海上|小岛/, 'shore'],
  [/树林|森林|花园|草地|草原|丛林|树洞|蘑菇屋/, 'forest'],
  [/冰川|雪地|雪山|雪国|北极|冰雪|雪原|南极|冬天|冰岛/, 'snow'],
  [/城市|小镇|街道|城里|马路|学校|公园|村庄|街上/, 'town'],
  [/沙漠|沙丘|绿洲|戈壁|峡谷/, 'desert'],
  [/城堡|糖果城|甜品|糖果屋|甜甜圈|糖果王国/, 'candy'],
  [/空白|画纸|白纸|画布/, 'paper'],
]
export const climates: Lexicon<Sky> = [
  [/日落|夕阳|傍晚|黄昏|晚霞/, 'sunset'],
  [/夜晚|星夜|夜空|晚上|天黑|黑夜|夜里/, 'night'],
  [/下雨|雨天|大雨|小雨/, 'rain'],
  [/下雪|雪花|飘雪/, 'snow'],
  [/泡泡|气泡/, 'bubble'],
  [/星光|流星/, 'spark'],
  [/晴天|白天|太阳|放晴/, 'clear'],
]
export const gestures: Lexicon<Pose> = [
  [/跳舞|舞蹈|起舞|扭一扭/, 'dance'],
  [/跳|蹦/, 'jump'],
  [/睡|晚安|休息/, 'sleep'],
  [/转圈|旋转|打滚/, 'spin'],
  [/飞|游|漂|飘/, 'glide'],
  [/走|跑|出发|追/, 'walk'],
]
const results: Lexicon<Effect> = [
  [/变大|长大|长高|变胖/, 'grow'],
  [/冒爱心|爱心泡|冒出爱心/, 'hearts'],
  [/彩虹/, 'rainbow'],
  [/变小|缩小/, 'shrink'],
  [/转圈|旋转/, 'spin'],
  [/跳一下|跳起来|蹦一下/, 'jump'],
]
export const animalNames: Record<keyof typeof animals, string[]> = {
  bunny: ['小白兔', '小兔子', '白兔', '小兔', '兔子', '兔兔', '兔'],
  kitten: ['小花猫', '小猫咪', '猫咪', '小猫', '花猫', '猫猫', '橘猫', '小黑猫', '小白猫', '猫'],
  puppy: ['小狗狗', '小狗', '狗狗', '狗'],
  bear: ['小熊', '棕熊', '熊熊', '熊'],
  panda: ['大熊猫', '小熊猫', '熊猫'],
  chick: ['小鸡', '小黄鸡', '鸡仔'],
  penguin: ['小企鹅', '企鹅'],
  fox: ['小狐狸', '狐狸', '小狐'],
  frog: ['小青蛙', '青蛙', '小蛙'],
  dino: ['小恐龙', '恐龙', '小绿龙'],
}
export const aliases = keys(animalNames)
  .flatMap(source => animalNames[source].map(name => ({ source, name })))
  .sort((a, b) => b.name.length - a.name.length)
export function animalFor(name: string) {
  return aliases.find(a => name.includes(a.name))?.source
}
const extra: Lexicon<Source> = [
  [/雨点|雨水|雨滴|水滴|小雨|大雨|下雨|雨/, 'drop'],
  [/乌云|雷电|闪电|风暴/, 'storm'],
  [/星星|星光|星子|流星|星辰|星/, 'star'],
  [/糖/, 'candy'],
  [/花朵|花儿|小花/, 'flowers'],
  [/蘑菇/, 'mushroom'],
  [/萝卜/, 'carrot'],
  [/珍珠|珠子/, 'pearl'],
  [/宝石|钻石|水晶/, 'gem'],
  [/云朵|云/, 'puff'],
  [/爱心|红心/, 'heart'],
  [/小鱼|金鱼/, 'fish'],
  [/陨石|石头/, 'planet'],
]
const numbers = '零一二三四五六七八九'
export const num = '([0-9零一二两三四五六七八九十]{1,3})'
export const digits = (s: string) => {
  if (/^\d+$/.test(s)) return Number(s)
  s = s.replace('两', '二')
  if (s.includes('十')) {
    const [a, b] = s.split('十')
    return (a ? numbers.indexOf(a) : 1) * 10 + (b ? numbers.indexOf(b) : 0)
  }
  return numbers.indexOf(s)
}
export const number = (text: string, suffix: string) => {
  const m = text.match(new RegExp(num + suffix))
  return m ? digits(m[1]) : undefined
}
export function match<T>(text: string, dict: Lexicon<T>): T | undefined {
  let result: T | undefined,
    first = Infinity
  for (const [re, val] of dict) {
    const i = text.search(re)
    if (i >= 0 && i < first) {
      first = i
      result = val
    }
  }
  return result
}
export function prop(text: string, actors: Thing[]): Source | undefined {
  const found = actors
    .filter(a => a.kind === 'doodle' && text.includes(a.name))
    .sort((a, b) => b.name.length - a.name.length)[0]
  if (found) return ('@' + found.id) as Source
  return match(text, [
    ...aliases.map(a => [new RegExp(a.name), a.source] as [RegExp, Source]),
    ...keys(items).map(k => [new RegExp(items[k]), k] as [RegExp, Source]),
    ...extra,
  ])
}
const find = /捡|寻找|找回|找齐|找到|收集|搜集|找|采集|搜寻|拿到|采摘|吃掉|吃到|寻宝|摘|抓到|拿走|集齐|拾取/
const catchIt = /接住|接到|接满|接(?=[零一二三四五六七八九十\d星糖苹贝雨雪花珍宝])|从天上掉|从天而降|接下/
export const dodge = /躲开|躲避|避开|躲过|闪开|躲|不能碰|不要碰|别碰|逃离|逃过|避让/
const game = (text: string): Game | undefined =>
  /自由互动|自由探索|点一下|点击/.test(text)
    ? 'explore'
    : /动画|短片|电影|表演/.test(text)
      ? 'movie'
      : catchIt.test(text)
        ? 'catch'
        : find.test(text)
          ? 'find'
          : dodge.test(text) || /坚持\d+秒/.test(text)
            ? 'dodge'
            : undefined
export function parts(text: string, actors: Thing[]) {
  const normalized = text.replace(/\s+/g, '')
  const avoid = normalized.split(dodge)[1]?.split(/[,，。;；]|再|接|找|收集/)[0]
  const collect = normalized.split(catchIt)[1] || normalized.split(find)[1]
  const treasure = collect?.split(/[,，。;；]|躲|避开|就/)[0]
  const amount =
    number(
      treasure || normalized,
      '(?:颗|只|个|朵|枚|条|块|片|串|分|把|次|件|根|棵|份|本|粒|架|星|糖|钻|宝|珍)',
    ) ?? number(treasure || normalized, '(?:颗|个|只|朵|枚|分|片|条|次|块)')
  return {
    place: match(normalized, where),
    biome: match(normalized, terrainWords),
    weather: match(normalized, climates),
    mode: game(normalized),
    effect: match(normalized, results),
    prize: treasure ? prop(treasure, actors) : undefined,
    danger: avoid ? prop(avoid, actors) : undefined,
    target: amount,
    seconds: number(normalized, '秒'),
    lives: number(normalized, '(?:条命|次机会|滴血|颗心)'),
  }
}
export const normalize = (text: string) =>
  text.replace(/[０-９]/g, d => String.fromCharCode(d.charCodeAt(0) - 0xfee0)).trim()
export const quote = /“[^”]*”|「[^」]*」|"[^"]*"|『[^』]*』|‘[^’]*’|'[^']*'/g
