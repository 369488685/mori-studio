import { expect, test, type Page } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const shot = (p: Page, name: string) =>
  p.screenshot({ path: '../artifacts/' + name + '.png', animations: 'disabled' })
async function enter(page: Page) {
  await page.goto('/')
  await btn(page, '进入小小宇宙').click()
  await btn(page, '打开海底的来信').waitFor()
  await page.waitForLoadState('networkidle')
  await shot(page, 'story-universe')
  await btn(page, '打开海底的来信').click()
  await expect(page).toHaveURL(/#\/world\/[a-f0-9]{32}$/)
  await expect(btn(page, '画主角')).toBeVisible()
  await page.waitForLoadState('networkidle')
  return '/api/projects/' + page.url().split('/').pop()
}
async function saved(p: Page) {
  await expect(p.locator('.save-badge')).toHaveText('已保存')
}
async function line(page: Page, board: string, points: number[][]) {
  const b = (await page.getByLabel(board).boundingBox())!
  const move = ([x, y]: number[]) => page.mouse.move(b.x + x * b.width, b.y + y * b.height, { steps: 3 })
  await move(points[0])
  await page.mouse.down()
  for (const p of points.slice(1)) await move(p)
  await page.mouse.up()
}
async function kitty(page: Page) {
  await btn(page, '画主角').click()
  await line(page, '生命画板', [
    [0.28, 0.46],
    [0.26, 0.28],
    [0.27, 0.12],
    [0.34, 0.18],
    [0.41, 0.29],
    [0.49, 0.27],
    [0.58, 0.29],
    [0.7, 0.12],
    [0.72, 0.24],
    [0.71, 0.47],
    [0.745, 0.59],
    [0.74, 0.69],
    [0.71, 0.76],
    [0.66, 0.81],
    [0.57, 0.85],
    [0.5, 0.86],
    [0.4, 0.85],
    [0.34, 0.82],
    [0.28, 0.76],
    [0.25, 0.66],
    [0.25, 0.57],
    [0.28, 0.46],
  ])
  await btn(page, '笔尖 32').click()
  await line(page, '生命画板', [
    [0.4, 0.49],
    [0.4, 0.535],
  ])
  await line(page, '生命画板', [
    [0.59, 0.49],
    [0.59, 0.535],
  ])
  await btn(page, '笔尖 8').click()
  await line(page, '生命画板', [
    [0.44, 0.64],
    [0.457, 0.655],
    [0.476, 0.646],
    [0.494, 0.616],
    [0.508, 0.646],
    [0.527, 0.664],
    [0.55, 0.638],
  ])
  await line(page, '生命画板', [
    [0.33, 0.59],
    [0.19, 0.56],
  ])
  await line(page, '生命画板', [
    [0.33, 0.64],
    [0.18, 0.68],
  ])
  await line(page, '生命画板', [
    [0.67, 0.59],
    [0.8, 0.54],
  ])
  await line(page, '生命画板', [
    [0.67, 0.64],
    [0.82, 0.68],
  ])
  await btn(page, '笔尖 32').click()
  await btn(page, '粉色').click()
  await line(page, '生命画板', [
    [0.482, 0.588],
    [0.503, 0.588],
  ])
  await line(page, '生命画板', [
    [0.35, 0.601],
    [0.375, 0.606],
  ])
  await line(page, '生命画板', [
    [0.61, 0.601],
    [0.635, 0.606],
  ])
  await page.getByLabel('伙伴名字').fill('橘子')
  await shot(page, 'story-draw')
  await btn(page, '美化预览').click()
  await expect(btn(page, '演每一幕')).toBeEnabled()
  await page
    .locator('.skin-options img')
    .last()
    .evaluate((img: HTMLImageElement) => img.decode())
  await shot(page, 'story-look')
  await btn(page, '演每一幕').click()
  await saved(page)
}
async function collect(page: Page) {
  await btn(page, '开始游戏').click()
  const canvas = page.locator('.canvas-stage')
  for (let i = 0; i < 3; i++) {
    const data = await page.locator('.piece-prize').first().boundingBox()
    if (!data) throw Error('missing prize')
    await page.mouse.click(data.x + data.width * 0.5, data.y + data.height * 0.5)
    await expect(canvas.locator('.piece-prize')).toHaveCount(2 - i, { timeout: 4500 })
  }
  await expect(btn(page, '去灯塔看日落')).toBeVisible()
}
test.describe('little universe', () => {
  test('original drawing, saved style, playable choice, portable export and remix', async ({
    page,
    context,
    browser,
  }) => {
    test.setTimeout(110000)
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    const api = await enter(page)
    await shot(page, 'story-editor')
    await kitty(page)
    await page.reload()
    await expect(btn(page, '主角 橘子')).toBeVisible()
    const payload = (await (await page.request.get(api)).json()).payload
    const hero = payload.things[1]
    expect(hero.image).not.toBe(hero.original)
    expect(hero.look).toBe('clay')
    expect(payload.story.scenes.every((s: { hero: string }) => s.hero === hero.id)).toBe(true)
    await shot(page, 'story-hero')
    await btn(page, '场景').click()
    await shot(page, 'story-scenes')
    await btn(page, '从头玩').click()
    await shot(page, 'story-game')
    await collect(page)
    await shot(page, 'story-choice')
    await btn(page, '去灯塔看日落').click()
    await btn(page, '播放动画').click()
    await expect(page.getByText('你听，大海在唱歌。')).toBeVisible()
    await btn(page, '暂停').click()
    await shot(page, 'story-movie')
    await btn(page, '继续播放').click()
    await btn(page, '跳到幕尾').click()
    await expect(page.getByText(/故事结束 ·/)).toBeVisible()
    await btn(page, '回去创作').click()
    await page.getByRole('button', { name: '第 1 幕 海底的来信' }).click()
    await btn(page, '分享作品').click()
    await btn(page, '为 v2 创建链接').click()
    const shared = await page.getByLabel('作品链接').inputValue()
    const viewer = await browser.newPage()
    await viewer.goto(shared)
    await expect(btn(viewer, '开始游戏')).toBeVisible()
    await btn(viewer, '复制并再创作').click()
    await expect(btn(viewer, '主角 橘子')).toBeVisible()
    await viewer.close()
    await page.keyboard.press('Escape')
    const dl = page.waitForEvent('download')
    await btn(page, '导出故事').click()
    await page.getByRole('button', { name: /下载可玩网页/ }).click()
    const file = resolve('../artifacts/story.html')
    await (await dl).saveAs(file)
    const local = await context.newPage()
    local.on('pageerror', e => errors.push(e.message))
    await local.context().setOffline(true)
    await local.goto(pathToFileURL(file).href)
    await collect(local)
    await btn(local, '坐火箭去月球').click()
    await expect(local.locator('.scene-info')).toContainText('点亮月亮')
    await btn(local, '开始游戏').click()
    await local.keyboard.down('ArrowRight')
    await expect
      .poll(async () => Number(await local.locator('.canvas-stage').getAttribute('data-hero-x')))
      .toBeGreaterThan(65)
    await local.keyboard.up('ArrowRight')
    await expect
      .poll(() =>
        local
          .locator('img')
          .evaluateAll((imgs: HTMLImageElement[]) =>
            imgs.every(i => i.src.startsWith('data:') && i.naturalWidth > 0),
          ),
      )
      .toBe(true)
    await context.setOffline(false)
    await local.close()
    await page.locator('.cast-row').click()
    await btn(page, '美化 橘子').click()
    await btn(page, '保留原画').click()
    await btn(page, '保存造型').click()
    await saved(page)
    await expect(btn(page, '主角 橘子').locator('img')).toHaveAttribute('src', hero.original)
    expect(errors).toEqual([])
  })
  test('local script, quick revision, custom painting and timeline', async ({ page }) => {
    test.setTimeout(80000)
    const api = await enter(page)
    await btn(page, '我来讲故事').click()
    await page
      .getByLabel('我的想法')
      .fill('小猫在森林躲开雨滴，接住 5 颗星星就变大。然后去月球跳舞，转圈说“晚安”。')
    await btn(page, '本地编排').click()
    await expect(page.locator('.draft-scenes section')).toHaveCount(2)
    await shot(page, 'story-plan')
    await btn(page, '用这个故事').click()
    await saved(page)
    await expect(page.locator('.objective')).toContainText('5 个星星')
    await btn(page, '一句话改这一幕').click()
    await page.getByLabel('我的想法').fill('接住 4 颗珍珠，去掉障碍')
    await btn(page, '预览修改').click()
    await btn(page, '应用到这一幕').click()
    await saved(page)
    await expect(page.locator('.objective')).toContainText('4 个珍珠')
    await expect(page.locator('.piece-danger')).toHaveCount(0)
    await btn(page, '撤销上一步').click()
    await expect(page.locator('.objective')).toContainText('5 个星星')
    await btn(page, '重做上一步').click()
    await expect(page.locator('.objective')).toContainText('4 个珍珠')
    await btn(page, '场景').click()
    await btn(page, '空白画纸').click()
    await btn(page, '自己画场景').click()
    await btn(page, '草绿色').click()
    await line(page, '背景画板', [
      [0.1, 0.83],
      [0.21, 0.68],
      [0.55, 0.87],
      [0.76, 0.63],
      [0.93, 0.86],
    ])
    await btn(page, '放到舞台上').click()
    await saved(page)
    await page.locator('.take-rail .take').nth(1).click()
    await btn(page, '玩法').click()
    await btn(page, '加动作').click()
    await page.getByLabel('动作台词').fill('偷偷告诉你，明天一起去森林。')
    await page.getByLabel('角色动作').selectOption('glide')
    const area = await page.locator('.canvas-stage').boundingBox()
    await page.mouse.click(area!.x + 0.8 * area!.width, area!.y + 0.3 * area!.height)
    await saved(page)
    await shot(page, 'story-timeline')
    const doc = (await (await page.request.get(api)).json()).payload.story.scenes
    expect(doc[0].painting).toMatch(/^data:image\/(webp|png)/)
    expect(doc[1].steps.at(-1).x).toBeCloseTo(80, 0)
    expect(doc[1].steps.at(-1).line).toMatch(/一起去森林/)
    await page.reload()
    await expect(page.locator('.canvas-stage .set-paper img')).toHaveCount(1)
    await btn(page, '时光机').click()
    await page.locator('.history-list button').last().click()
    await btn(page, '恢复').click()
    await btn(page, '确认恢复').click()
    await expect(page.locator('.scene-title')).toHaveValue('海底的来信')
    await btn(page, '随机故事').click()
    await btn(page, '分头再会').click()
    await expect(page.locator('.draft-scenes section')).toHaveCount(4)
    await btn(page, '两个结局').click()
    await expect(page.locator('.draft-scenes section')).toHaveCount(3)
    await btn(page, '再来一个').click()
    await btn(page, '用这个故事').click()
    await saved(page)
    expect((await (await page.request.get(api)).json()).payload.story.scenes[0].place).not.toBe('paper')
  })
  test('phone and tablet editing, user-defined endings and continued island access', async ({ page }) => {
    test.setTimeout(70000)
    await page.setViewportSize({ width: 390, height: 844 })
    await enter(page)
    await shot(page, 'story-mobile')
    for (const w of [320, 375, 430, 768, 820, 980, 1180]) {
      await page.setViewportSize({ width: w, height: 780 })
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await btn(page, '从空白开始').click()
    await btn(page, '新建空白作品').click()
    await expect(page.locator('.canvas-stage .set-paper')).toBeVisible()
    await btn(page, '加一幕').click()
    await page.locator('.new-page>button').first().click()
    await btn(page, '上一格').click()
    await btn(page, '加分支').click()
    await page.getByLabel('选项内容').fill('走进传送门')
    await page.getByLabel('前往哪一幕').selectOption('end')
    await page.getByLabel('结尾旁白').fill('这是我自己的结局')
    await expect(page.locator('.way')).toContainText('走进传送门')
    await btn(page, '从头玩').click()
    await btn(page, '播放动画').click()
    await btn(page, '跳到幕尾').click()
    await btn(page, '走进传送门').click()
    await expect(page.getByText(/这是我自己的结局/)).toBeVisible()
    await btn(page, '回去创作').click()
    await btn(page, '法则小岛').click()
    await expect(btn(page, '糖果雨')).toBeVisible()
    await btn(page, '故事工坊').click()
    await expect(page.getByLabel('结尾旁白')).toHaveValue('这是我自己的结局')
  })
})

test('named friend opens an authored portal, custom rules persist', async ({ page }) => {
  const api = await enter(page)
  await btn(page, '法则').click()
  await page.getByRole('button', { name: /遇见伙伴.*穿过传送门/ }).click()
  await page.getByLabel('指定道具').selectOption('fish')
  await page.getByLabel('传送目的地').selectOption('beach')
  await btn(page, '加法则').click()
  await page.getByLabel('法则条件').selectOption('time')
  await page.getByLabel('法则数字').selectOption('1')
  await page.getByLabel('变成什么天气').selectOption('night')
  await saved(page)
  await shot(page, 'story-magic')
  const doc = await (await page.request.get(api)).json()
  expect(doc.payload.story.scenes[0].magic).toHaveLength(2)
  await page.reload()
  await btn(page, '从头玩').click()
  await btn(page, '开始游戏').click()
  await expect(page.locator('.canvas-stage .sky-night')).toBeVisible()
  const fish = (await page.locator('.canvas-stage .piece-friend').boundingBox())!
  await page.mouse.click(fish.x + fish.width / 2, fish.y + fish.height / 2)
  await expect(page.getByText(/刚刚触发.*法则 1/)).toBeVisible()
  await btn(page, '穿过传送门 · 晚安，灯塔').click()
  await expect(btn(page, '播放动画')).toBeVisible()
  await btn(page, '回去创作').click()
  await btn(page, '删除这一幕').click()
  await btn(page, '确认删除').click()
  await saved(page)
  const current = await (await page.request.get(api)).json()
  expect(current.payload.story.scenes[0].magic).toHaveLength(1)
  expect(current.payload.story.scenes[0].exits).toHaveLength(1)
})
