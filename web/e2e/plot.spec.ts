import { test, expect, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const shot = (p: Page, name: string) =>
  p.screenshot({ path: '../artifacts/story-' + name + '.png', animations: 'disabled' })
const intro = '遇到一只可爱的小白兔',
  finish = '手拉手回家'
async function ink(page: Page, points: number[][]) {
  const b = (await page.getByLabel('生命画板').boundingBox())!
  for (const [i, [x, y]] of points.entries()) {
    await page.mouse.move(b.x + b.width * x, b.y + b.height * y, { steps: i ? 3 : 1 })
    if (i === 0) await page.mouse.down()
  }
  await page.mouse.up()
}
async function draw(page: Page) {
  await btn(page, '画主角').click()
  await ink(page, [
    [0.29, 0.45],
    [0.28, 0.15],
    [0.405, 0.29],
    [0.49, 0.266],
    [0.578, 0.28],
    [0.69, 0.11],
    [0.704, 0.42],
    [0.74, 0.55],
    [0.72, 0.67],
    [0.65, 0.78],
    [0.54, 0.834],
    [0.43, 0.825],
    [0.31, 0.72],
    [0.267, 0.62],
    [0.27, 0.52],
    [0.29, 0.45],
  ])
  await btn(page, '笔尖 32').click()
  await ink(page, [
    [0.398, 0.46],
    [0.4, 0.505],
  ])
  await ink(page, [
    [0.605, 0.453],
    [0.605, 0.496],
  ])
  await btn(page, '笔尖 17').click()
  await ink(page, [
    [0.487, 0.552],
    [0.5, 0.563],
    [0.512, 0.551],
  ])
  await ink(page, [
    [0.455, 0.634],
    [0.488, 0.657],
    [0.518, 0.657],
    [0.554, 0.62],
  ])
  await page.getByLabel('伙伴名字').fill('小点点')
  await btn(page, '美化预览').click()
  await expect(btn(page, '演每一幕')).toBeEnabled()
  await shot(page, 'doll-before')
  await btn(page, '捏成玩偶').click()
  await expect(btn(page, '小猫造型')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByAltText('舞台上的玩偶')).toBeVisible()
  const old = await page.getByAltText('舞台上的玩偶').getAttribute('src')
  await page.getByLabel('玩偶表情').selectOption('wink')
  await page.getByLabel('玩偶配饰').selectOption('bow')
  expect((await page.getByAltText('舞台上的玩偶').getAttribute('src')) !== old).toBe(true)
  await shot(page, 'doll-after')
  await page.setViewportSize({ width: 390, height: 844 })
  await shot(page, 'doll-phone')
  const modal = page.locator('.doll-sheet')
  expect(await modal.evaluate(e => e.scrollWidth <= e.clientWidth + 1)).toBeTruthy()
  await page.setViewportSize({ width: 1440, height: 940 })
  await btn(page, '演每一幕').click()
  await expect(page.locator('.save-badge')).toHaveText('已保存')
}
async function meet(p: Page, offline = false) {
  await btn(p, '出发找伙伴').click()
  await expect(btn(p, '探索完了')).toHaveCount(0)
  const actor = p.locator('.canvas-stage .meet-target')
  const box = (await actor.boundingBox())!
  await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(p.locator('.joining-hands')).toBeVisible()
  await expect(p.getByAltText('回家的小木屋')).toBeVisible()
  if (!offline) {
    await btn(p, '暂停').click()
    const stage = p.locator('.canvas-stage')
    const x = await stage.getAttribute('data-hero-x')
    await p.waitForTimeout(120)
    expect(await stage.getAttribute('data-hero-x')).toBe(x)
    await btn(p, '继续播放').click()
    await p.waitForTimeout(640)
    await shot(p, 'duet-walk')
  }
  await expect(p.locator('.won-text')).toContainText(finish)
  await expect(btn(p, '再玩一次')).toBeVisible()
  if (offline) {
    expect(
      await p
        .locator('img')
        .evaluateAll(nodes => nodes.every(n => n.complete && n.naturalWidth > 0 && n.src.startsWith('data:'))),
    ).toBeTruthy()
  }
}
test('a drawn kitten can meet a rabbit, walk home, undo the arrangement and play it offline', async ({
  page,
  context,
}) => {
  const faults: string[] = []
  page.on('pageerror', e => faults.push(e.message))
  await page.goto('/#/universe')
  await btn(page, '从空白开始').click()
  await btn(page, '糖果城堡').click()
  await btn(page, '玩法').click()
  await btn(page, '寻宝').click()
  await draw(page)
  await page.getByLabel('这一幕的名字').fill('小点点的新朋友')
  await page.getByLabel('开场旁白').fill(intro)
  await page.getByLabel('结尾旁白').fill(finish)
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await page.reload()
  await expect(btn(page, '按剧情布置舞台')).toBeVisible()
  await expect(page.locator('.objective')).toContainText('找齐 3 个糖果')
  await shot(page, 'duet-plan')
  await btn(page, '预演').click()
  await expect(page.locator('.plot-preview')).toContainText('走到小白兔身边')
  await btn(page, '应用到这一幕').click()
  await expect(page.locator('.objective')).toContainText('走到小白兔身边')
  await btn(page, '撤销上一步').click()
  await expect(page.locator('.objective')).toContainText('找齐 3 个糖果')
  await expect(page.getByLabel('开场旁白')).toHaveValue(intro)
  await btn(page, '重做上一步').click()
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await page.reload()
  await expect(page.locator('.objective')).toContainText('走到小白兔身边')
  await expect(btn(page, '按剧情布置舞台')).toHaveCount(0)
  await shot(page, 'duet-ready')
  await page.locator('.cast-row').click()
  await btn(page, '美化 小点点').click()
  await expect(page.getByLabel('玩偶表情')).toHaveValue('wink')
  await expect(page.getByLabel('玩偶配饰')).toHaveValue('bow')
  await btn(page, '关闭').click()
  await btn(page, '看结尾动画').click()
  await expect(page.getByAltText('回家的小木屋')).toBeVisible()
  await btn(page, '回去修改').click()
  await btn(page, '试玩这一幕').click()
  await meet(page)
  await shot(page, 'duet-done')
  await btn(page, '回去创作').click()
  const file = resolve('../artifacts/bunny.html')
  for (const [name, dest] of [
    ['保存可编辑绘本', resolve('../artifacts/bunny.mori.json')],
    ['下载可玩网页', file],
  ]) {
    const download = page.waitForEvent('download')
    await btn(page, '导出故事').click()
    await page.getByRole('button', { name: new RegExp(name) }).click()
    await (await download).saveAs(dest)
  }
  const api = '/api/projects/' + page.url().split('/').pop()
  const project = (await (await page.request.get(api)).json()).payload
  expect(project.things[1]).toMatchObject({
    name: '小点点',
    look: 'doll',
    doll: { kind: 'kitten', expression: 'wink' },
  })
  expect(project.things[1].original.startsWith('data:image/png')).toBeTruthy()
  const local = await context.newPage()
  await context.setOffline(true)
  await local.goto(pathToFileURL(file).href)
  await meet(local, true)
  await context.setOffline(false)
  await local.close()
  await btn(page, '小白兔').click()
  await btn(page, '删除道具').click()
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await expect(page.locator('.objective')).toContainText('自由探索')
  await btn(page, '撤销上一步').click()
  await expect(page.locator('.objective')).toContainText('小白兔')
  expect(faults).toEqual([])
})
test('an unknown friend can be drawn by name and joined to the plot on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/universe')
  await btn(page, '从空白开始').click()
  await btn(page, '剧情').click()
  await page.getByLabel('开场旁白').fill('在海边遇到一只会说话的云朵鲸')
  await page.getByLabel('结尾旁白').fill('一起跳舞')
  await btn(page, '画出云朵鲸').click()
  await expect(page.getByLabel('道具名字')).toHaveValue('云朵鲸')
  await btn(page, '蓝色').click()
  await ink(page, [
    [0.15, 0.47],
    [0.39, 0.28],
    [0.6, 0.35],
    [0.69, 0.55],
    [0.85, 0.49],
    [0.71, 0.78],
    [0.37, 0.75],
    [0.15, 0.47],
  ])
  await btn(page, '美化预览').click()
  await btn(page, '捏成玩偶').click()
  await btn(page, '跟着轮廓造型').click()
  await btn(page, '放进这一幕').click()
  await btn(page, '按剧情布置舞台').click()
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await expect(page.locator('.objective')).toContainText('走到云朵鲸身边')
  await expect(btn(page, '云朵鲸')).toHaveCount(1)
  await expect(page.getByLabel('编辑舞台 · 灯塔海岸')).toBeVisible()
  await shot(page, 'duet-phone')
  await btn(page, '从头玩').click()
  await btn(page, '出发找伙伴').click()
  const box = (await page.locator('.canvas-stage .meet-target').boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(page.locator('[data-ending="dance"]')).toBeVisible()
  await btn(page, '跳过结尾').click()
  await expect(page.locator('.won-text')).toContainText('一起跳舞')
})

test('the featured example can become a different story, while narration alone stays literal', async ({
  page,
}) => {
  await page.goto('/#/universe')
  await btn(page, '打开小点点的新朋友').click()
  await expect(btn(page, '主角 小点点')).toBeVisible()
  await expect(page.locator('.objective')).toContainText('走到小白兔身边')
  await page.getByLabel('开场旁白').fill('在雪地遇到了一只小狐狸')
  await page.getByLabel('结尾旁白').fill('一起到海边跳舞，天空出现彩虹')
  await btn(page, '只改旁白，保留舞台').click()
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await page.reload()
  await expect(page.locator('.objective')).toContainText('走到小白兔身边')
  await btn(page, '重新读一遍剧情').click()
  await btn(page, '按剧情布置舞台').click()
  await expect(page.getByLabel('编辑舞台 · 冰雪山谷')).toBeVisible()
  await expect(page.locator('.objective')).toContainText('走到小狐狸身边')
  await expect(btn(page, '小白兔')).toHaveCount(0)
  await btn(page, '看结尾动画').click()
  const demo = page.locator('.plot-preview')
  await expect(demo.getByLabel('故事舞台 · 灯塔海岸')).toBeVisible()
  await expect(demo.locator('.scene-rainbow')).toBeVisible()
  await expect(demo.locator('[data-ending="dance"]')).toBeVisible()
  await btn(page, '回去修改').click()
  await page.locator('.manual-finale summary').click()
  await page.getByLabel('结尾动作').selectOption('jump')
  await btn(page, '看结尾动画').click()
  await expect(demo.locator('[data-ending="jump"]')).toBeVisible()
  await btn(page, '回去修改').click()
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await page.reload()
  await btn(page, '看结尾动画').click()
  await expect(demo.locator('[data-ending="jump"]')).toBeVisible()
})
