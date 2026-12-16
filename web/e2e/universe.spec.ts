import { expect, test, type Page } from '@playwright/test'
import { resolve } from 'node:path'

const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const shot = (p: Page, name: string) =>
  p.screenshot({ path: '../artifacts/story-' + name + '.png', animations: 'disabled' })
const book = async (page: Page) => {
  await expect(page).toHaveURL(/#\/world\/[a-f0-9]{32}$/)
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  return (await page.request.get('/api/projects/' + page.url().split('/').pop())).json()
}
test('universe starts with a choice and four independent ways to create', async ({ page }) => {
  await page.goto('/#/universe')
  await page.waitForLoadState('networkidle')
  for (const w of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width: w, height: w < 700 ? 844 : 940 })
    await expect(btn(page, '画主角')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w)
    if (w === 390) await shot(page, 'universe-mobile')
  }
  await btn(page, '画主角').click()
  await expect(page.getByLabel('生命画板')).toBeVisible()
  await page.keyboard.press('Escape')
  await btn(page, '返回小小宇宙').click()
  await btn(page, '我来讲故事').click()
  await expect(page.getByLabel('我的想法')).toBeVisible()
  await page.getByLabel('我的想法').fill('去沙漠找三个宝石，然后到海边跳舞')
  await btn(page, '本地编排').click()
  await btn(page, '用这个故事').click()
  const story = await book(page)
  expect(story.payload.story.scenes[0].place).toBe('desert')
  await btn(page, '返回小小宇宙').click()
  await btn(page, '随机故事').click()
  const other = await book(page)
  expect(other.id).not.toBe(story.id)
  expect(other.current).toBe(1)
  expect(other.payload.story.scenes.length).toBeGreaterThan(1)
  await btn(page, '返回小小宇宙').click()
  await btn(page, '从空白开始').click()
  await expect(page.locator('.set-paper').first()).toBeVisible()
  expect((await book(page)).payload.story.scenes).toHaveLength(1)
})
test('postman replay never calls a model, reaches both endings and exports a new editable copy', async ({
  page,
}) => {
  const calls: string[] = []
  page.on('request', req => {
    if (req.url().endsWith('/story')) calls.push(req.url())
  })
  await page.goto('/#/universe')
  await btn(page, '打开小小邮差').click()
  const original = await book(page)
  expect(original.current).toBe(1)
  expect(original.cover).toBe('set-forest')
  expect(original.payload.story.scenes).toHaveLength(3)
  await expect(btn(page, '第 1 幕 森林里的星星邮票')).toBeVisible()
  await page.waitForLoadState('networkidle')
  await shot(page, 'postman')
  for (const dest of ['去海边跳舞', '去雪地找雪人']) {
    await btn(page, '从头玩').click()
    await btn(page, '开始游戏').click()
    for (let i = 1; i >= 0; i--) {
      const piece = (await page.locator('.piece-prize').first().boundingBox())!
      await page.mouse.click(piece.x + piece.width / 2, piece.y + piece.height / 2)
      await expect(page.locator('.piece-prize')).toHaveCount(i)
    }
    await btn(page, dest).click()
    if (dest === '去海边跳舞') {
      await btn(page, '播放动画').click()
      await btn(page, '跳到幕尾').click()
      await btn(page, '海边的故事结束啦').click()
    } else {
      await btn(page, '开始游戏').click()
      const piece = (await page.locator('.piece-prize').first().boundingBox())!
      await page.mouse.click(piece.x + piece.width / 2, piece.y + piece.height / 2)
      await btn(page, '雪地的故事结束啦').click()
    }
    await expect(btn(page, '再玩一次')).toBeVisible()
    await btn(page, '回去创作').click()
  }
  await btn(page, '导出故事').click()
  const dl = page.waitForEvent('download')
  await page.getByRole('button', { name: /保存可编辑绘本/ }).click()
  const file = resolve('../artifacts/postman.mori.json')
  await (await dl).saveAs(file)
  await btn(page, '返回小小宇宙').click()
  await expect(btn(page, '打开绘本')).toBeVisible()
  await page.getByLabel('选择绘本文件').setInputFiles(file)
  const copy = await book(page)
  expect(copy.id).not.toBe(original.id)
  expect(copy.payload).toEqual(original.payload)
  expect(calls).toHaveLength(0)
})
test('map follows an explicit ending, extends only one branch and helps repair disconnected scenes', async ({
  page,
}) => {
  await page.goto('/#/universe')
  await btn(page, '打开小小邮差').click()
  await btn(page, '故事地图').click()
  await expect(page.getByText('2 个结局场景')).toBeVisible()
  await shot(page, 'map')
  await btn(page, '查看第 2 幕').click()
  await btn(page, '编辑这幕').click()
  await btn(page, '写续集').click()
  await page.getByLabel('我的想法').fill('和小鱼在海边一起跳舞')
  await btn(page, '本地编排').click()
  await expect(page.getByLabel('续写哪条路')).toHaveValue('1')
  await btn(page, '接到故事后面').click()
  const scenes = (await book(page)).payload.story.scenes
  expect(scenes[1].exits[0].to).toBe(scenes[3].id)
  expect(scenes[2].exits[0].to).toBe('end')
  await btn(page, '第 1 幕 森林里的星星邮票').click()
  await btn(page, '编辑分支 2').click()
  await btn(page, '移除分支').click()
  await btn(page, '故事地图').click()
  await page.getByRole('button', { name: /1 幕还没连上/ }).click()
  await page.getByLabel('选择分支起点').selectOption('0')
  await btn(page, '连一条路').click()
  await expect(page.getByText(/未连接/)).toHaveCount(0)
  await btn(page, '从这里玩').click()
  await expect(page.locator('.scene-info')).toContainText('雪人藏在哪儿')
  await btn(page, '回去创作').click()
  await page.reload()
  await page.setViewportSize({ width: 390, height: 844 })
  await btn(page, '故事地图').click()
  await expect(page.locator('.map-stop')).toHaveCount(4)
  await shot(page, 'map-mobile')
})
test('a sentence becomes a rule that fires on the second star and two alternative endings', async ({
  page,
}) => {
  await page.goto('/#/universe')
  await btn(page, '我来讲故事').click()
  await page
    .getByLabel('我的想法')
    .fill('在森林找三颗星星，当收到第二颗就下雪。然后去海边跳舞，或者去雪地找雪人。')
  await btn(page, '本地编排').click()
  await expect(page.locator('.draft-scenes section')).toHaveCount(3)
  await expect(page.getByText('附带 1 条世界法则')).toBeVisible()
  await shot(page, 'branch-plan')
  await btn(page, '用这个故事').click()
  await book(page)
  await btn(page, '法则').click()
  await page.getByLabel('说一句法则').fill('过了1秒就出彩虹')
  await btn(page, '用这条法则').click()
  await book(page)
  await btn(page, '从头玩').click()
  await btn(page, '开始游戏').click()
  await expect(page.locator('.scene-rainbow')).toBeVisible()
  for (let i = 1; i <= 3; i++) {
    const piece = (await page.locator('.piece-prize').first().boundingBox())!
    await page.mouse.click(piece.x + piece.width / 2, piece.y + piece.height / 2)
    await expect(page.locator('.piece-prize')).toHaveCount(3 - i)
    if (i === 1) await expect(page.locator('.story-set')).toHaveClass(/sky-clear/)
    if (i === 2) {
      await expect(page.locator('.story-set')).toHaveClass(/sky-snow/)
      await shot(page, 'snowfall')
    }
  }
  await expect(btn(page, '去海边跳舞')).toBeVisible()
  await btn(page, '去雪地找雪人').click()
  await expect(page.locator('.scene-info')).toContainText('冰雪山谷')
})
test('a hand-drawn arc survives save, reload and playback', async ({ page }) => {
  await page.goto('/#/universe')
  await btn(page, '从空白开始').click()
  await btn(page, '场景').click()
  await btn(page, '落日沙漠').click()
  await btn(page, '玩法').click()
  await page.getByLabel('角色动作').selectOption('glide')
  await btn(page, '画运动路线').click()
  const rect = (await page.getByLabel('画运动路线').boundingBox())!
  for (let i = 0; i <= 28; i++) {
    const t = i / 28
    await page.mouse.move(
      rect.x + rect.width * (0.26 + t * 0.6),
      rect.y + rect.height * (0.71 - 0.47 * Math.sin(t * Math.PI)),
    )
    if (!i) await page.mouse.down()
  }
  await page.mouse.up()
  await shot(page, 'motion')
  await btn(page, '试走一次').click()
  await expect
    .poll(() => page.locator('.trace-sheet .canvas-stage').getAttribute('data-hero-y').then(Number))
    .toBeLessThan(40)
  await btn(page, '用这条路线').click()
  const path = (await book(page)).payload.story.scenes[0].steps[0].path
  expect(path.length).toBeGreaterThan(15)
  await page.reload()
  await btn(page, '从头玩').click()
  await btn(page, '播放动画').click()
  await expect
    .poll(() => page.locator('.canvas-stage').getAttribute('data-hero-y').then(Number))
    .toBeLessThan(40)
  await btn(page, '跳到幕尾').click()
  await expect(page.locator('.canvas-stage')).toHaveAttribute('data-hero-x', /^86/)
})
