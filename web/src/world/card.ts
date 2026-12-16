import { ruleName, type Rule } from './engine'
import { trialOutcome, type Experiment, type Snapshot } from './experiments'
import { download } from '../state'

// Render locally from the two trials, without exporting names, project IDs or the child's prompt.
export async function makeCard(
  kind: Experiment,
  pair: Snapshot[][],
  rule: Rule,
  portrait: string,
  guess?: boolean,
) {
  const canvas = document.createElement('canvas')
  canvas.width = 1560
  canvas.height = 1760
  const ctx = canvas.getContext('2d')!
  ctx.scale(2, 2)
  const paper = '#f7f6ff',
    purple = '#6845e6',
    ink = '#252544',
    slate = '#6c6e89'
  const sky = ctx.createLinearGradient(0, 0, 780, 880)
  sky.addColorStop(0, '#e9e2ff')
  sky.addColorStop(0.48, '#d7f3ff')
  sky.addColorStop(1, '#f0ebff')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 780, 880)
  function box(x: number, y: number, w: number, h: number, r: number, color: string) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }
  function label(
    text: string,
    x: number,
    y: number,
    size: number,
    color = ink,
    bold = 600,
    max = 665,
    align: CanvasTextAlign = 'left',
  ) {
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.font = bold + ' ' + size + 'px "Nunito Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.fillText(text, x, y, max)
  }
  async function pic(src: string) {
    const image = new Image()
    image.src = src
    await image.decode()
    return image
  }
  function stamp(img: HTMLImageElement, x: number, y: number, w: number, h = w) {
    const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight)
    const width = img.naturalWidth * scale,
      height = img.naturalHeight * scale
    ctx.drawImage(img, x - width / 2, y - height / 2, width, height)
  }
  const [logo, island, star, hero, cloud] = await Promise.all(
    ['./mori.svg', './art/island.webp', './art/star.webp', portrait, './art/puff.webp'].map(pic),
  )
  const title = { door: '怎样才能进家门？', rain: '这场雨会再来吗？', custom: '我的法则会做什么？' }[kind]
  const hit = pair[1].find(s => s.hits > 0)
  const finale = pair[1].at(-1)!
  const observation =
    kind === 'door'
      ? '吃了糖，两边的伙伴都长大了。吃完萝卜，右边的伙伴缩小了。'
      : kind === 'rain'
        ? '雨里长出蘑菇，伙伴吃了蘑菇飞到云上，云又带来了雨。'
        : '我给两座小岛同样的条件，只改动一条法则。'
  const why =
    kind === 'door'
      ? '门只让大小不超过 1.27 倍的伙伴通过。'
      : kind === 'rain'
        ? '一件事引起下一件，绕回起点就是循环。'
        : finale.hits
          ? '我找到了让小岛发生变化的开关。'
          : '这次没有触发，换一个条件再试试。'
  box(32, 32, 716, 816, 36, '#ffffff')
  stamp(logo, 86, 88, 42)
  label('Mori   /   小小宇宙', 119, 90, 19, purple, 800)
  label('我的实验记录', 700, 90, 16, slate, 600, 170, 'right')
  label(title, 68, 161, 39, ink, 800)
  stamp(star, 666, 171, 76)
  stamp(star, 607, 139, 32)
  label(
    guess === undefined
      ? '我让两座小岛一起运行，看看哪里不一样。'
      : '我猜是' + (guess ? '右' : '左') + '边。再让两座小岛一起运行，看看结果。',
    70,
    210,
    18,
    slate,
    500,
  )
  box(66, 248, 648, 61, 17, paper)
  label('只改变这条法则', 88, 279, 16, purple, 650)
  label(ruleName(rule), 687, 279, 21, ink, 700, 435, 'right')
  for (let i = 0; i < 2; i++) {
    const s = pair[i].at(-1)!
    const x = 66 + i * 332
    const color = i ? purple : '#6b7894'
    box(x, 328, 316, 289, 22, i ? '#f1edff' : '#f4f6fb')
    label(i ? '打开法则' : '关掉法则', x + 20, 357, 18, color, 700)
    label('触发 ' + s.hits + ' 次', x + 295, 358, 15, color, 500, 120, 'right')
    const y = 454
    stamp(cloud, x + 263, y - 43, 67)
    stamp(island, x + 158, y, 261, 155)
    const size = 55 * s.actor.size
    stamp(hero, x + (s.actor.won ? 143 : 171), y + (s.flight ? -37 : 3), size)
    label(trialOutcome(s, kind), x + 158, 558, 21, ink, 700, 280, 'center')
    label('伙伴大小  × ' + s.actor.size.toFixed(2), x + 158, 589, 15, slate, 550, 284, 'center')
  }
  label('我发现了', 69, 669, 23, purple, 800)
  label(
    hit ? '第 ' + hit.at.toFixed(1) + ' 秒第一次触发' : '观察了 ' + finale.at.toFixed(1) + ' 秒',
    709,
    670,
    16,
    slate,
    600,
    362,
    'right',
  )
  label(observation, 69, 713, 18, ink, 550, 644)
  label(why, 69, 748, 18, ink, 550, 644)
  ctx.setLineDash([4, 6])
  ctx.strokeStyle = '#dbd7ee'
  ctx.beginPath()
  ctx.moveTo(69, 782)
  ctx.lineTo(710, 782)
  ctx.stroke()
  label('如果再改一条法则，世界又会有什么不同？', 69, 811, 16, slate, 500)
  label('MORI  LAB', 710, 811, 14, purple, 800, 120, 'right')
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(file => (file ? resolve(file) : reject(Error())), 'image/png'),
  )
  download('我的小岛实验-' + { door: '回家', rain: '下雨', custom: '法则' }[kind] + '.png', blob)
}
