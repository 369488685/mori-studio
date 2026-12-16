import { expect, test, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const shot = (p: Page, name: string) =>
  p.screenshot({ path: '../artifacts/story-' + name + '.png', animations: 'disabled' })
async function play(page: Page) {
  await btn(page, '开始探索').click()
  await btn(page, '点一下贝壳').click()
  await expect(page.locator('.scene-say')).toHaveText('先找到「海浪钥匙」吧')
  await expect(btn(page, '还缺一件宝贝')).toBeDisabled()
  await btn(page, '点一下小鱼').click()
  await expect(page.locator('.story-bag')).toContainText('海浪钥匙')
  await btn(page, '点一下贝壳').click()
  await expect(page.locator('.story-bag')).toContainText('彩虹种子')
  await shot(page, 'rainbow-game')
  await btn(page, '完成任务').click()
  await page.getByRole('button', { name: /下一幕 · 沙漠的小花园/ }).click()
  await btn(page, '开始探索').click()
  await expect(page.locator('.story-bag')).toContainText('彩虹种子')
  await btn(page, '点一下白云').click()
  await expect(page.locator('.canvas-stage .sky-rain')).toBeVisible()
  await expect(page.locator('.story-bag')).toContainText('彩虹花')
  await btn(page, '完成任务').click()
  await page.getByRole('button', { name: /下一幕 · 彩虹花的约定/ }).click()
  await btn(page, '播放动画').click()
  await expect(page.locator('.scene-rainbow')).toBeVisible()
  await expect(page.locator('.speaker-label')).toHaveText('鲜花')
  await expect(page.locator('.support-cast .in-spotlight')).toBeVisible()
  await btn(page, '跳到幕尾').click()
  await btn(page, '再玩一次').click()
  await expect(page.locator('.story-bag')).toContainText('还空着呢')
}
test('free interaction, cross-scene inventory conditions, restart, offline', async ({ page, context }) => {
  await page.goto('/#/universe')
  await btn(page, '打开藏起来的彩虹').click()
  await btn(page, '法则').click()
  await page.getByRole('button', { name: /点一下贝壳.*得到/ }).click()
  await expect(page.getByLabel('背包条件')).toHaveValue('海浪钥匙')
  await shot(page, 'rainbow-rules')
  await btn(page, '从头玩').click()
  await play(page)
  await btn(page, '回去创作').click()
  await btn(page, '导出故事').click()
  const dl = page.waitForEvent('download')
  await page.getByRole('button', { name: /下载可玩网页/ }).click()
  const file = resolve('../artifacts/rainbow.html')
  await (await dl).saveAs(file)
  const local = await context.newPage()
  await context.setOffline(true)
  await local.goto(pathToFileURL(file).href)
  await play(local)
  await context.setOffline(false)
})
test('children draw an item, set its gift rule, and control the win condition', async ({ page }) => {
  await page.goto('/#/universe')
  await btn(page, '从空白开始').click()
  await btn(page, '玩法').click()
  await btn(page, '自由互动').click()
  await btn(page, '道具').click()
  await btn(page, '自己画道具').click()
  const box = (await page.getByLabel('生命画板').boundingBox())!
  for (let i = 0; i < 80; i++) {
    const t = (2 * Math.PI * i) / 79
    await page.mouse.move(
      box.x + box.width * (0.5 + 0.23 * Math.sin(t)),
      box.y + box.height * (0.5 + 0.31 * Math.cos(t)),
    )
    if (!i) await page.mouse.down()
  }
  await page.mouse.up()
  await page.getByLabel('道具名字').fill('圆圆')
  await btn(page, '美化预览').click()
  await btn(page, '放进这一幕').click()
  await expect(btn(page, '主角 团子')).toBeVisible()
  await btn(page, '法则').click()
  await btn(page, '加法则').click()
  await page.getByLabel('法则条件').selectOption('tap')
  await page.getByLabel('指定道具').selectOption({ index: 1 })
  await page.getByLabel('法则效果').selectOption('gift')
  await page.getByLabel('宝贝名字').fill('太阳饼')
  await btn(page, '玩法').click()
  await page.getByLabel('探索目标').selectOption('太阳饼')
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await page.reload()
  await btn(page, '从头玩').click()
  await btn(page, '开始探索').click()
  await btn(page, '点一下圆圆').click()
  await expect(page.locator('.story-bag')).toContainText('太阳饼')
  await btn(page, '完成任务').click()
  await expect(btn(page, '再玩一次')).toBeVisible()
})
test('landscape generator keeps the selected seed in editable and standalone versions', async ({
  page,
  context,
}) => {
  await page.goto('/#/universe')
  await btn(page, '从空白开始').click()
  await btn(page, '生成幻想星球').click()
  await btn(page, '山谷湖畔').click()
  await page.locator('.planet-choices').getByText('青柠谷').click()
  const terrain = page.locator('.canvas-stage .set-dream>img').first()
  const before = await terrain.getAttribute('src')
  await page.locator('.planet-choices').getByText('青柠谷').click()
  await expect(terrain).not.toHaveAttribute('src', before!)
  await terrain.evaluate((t: HTMLImageElement) => t.decode())
  await shot(page, 'planet')
  for (const [name, color, file] of [
    ['云海浮岛', '青柠谷', 'isles'],
    ['珊瑚花园', '薄荷湖', 'reef'],
    ['星环天际', '紫夜星', 'rings'],
  ]) {
    await btn(page, name).click()
    await page.getByLabel('星球颜色').getByRole('button', { name: color, exact: true }).click()
    await expect(btn(page, name)).toHaveAttribute('aria-pressed', 'true')
    await terrain.evaluate((t: HTMLImageElement) => t.decode())
    await shot(page, file)
  }
  await page.locator('.planet-choices').getByText('紫夜星').click()
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await terrain.evaluate((t: HTMLImageElement) => t.decode())
  const final = await terrain.getAttribute('src')
  await shot(page, 'planet-night')
  await page.reload()
  expect(await terrain.getAttribute('src')).toBe(final)
  await btn(page, '导出故事').click()
  const dl = page.waitForEvent('download')
  await page.getByRole('button', { name: /下载可玩网页/ }).click()
  const file = resolve('../artifacts/planet.html')
  await (await dl).saveAs(file)
  const local = await context.newPage()
  await context.setOffline(true)
  await local.goto(pathToFileURL(file).href)
  const offline = local.locator('.canvas-stage .set-dream>img').first()
  await offline.evaluate((t: HTMLImageElement) => t.decode())
  expect(await offline.getAttribute('src')).toBe(final)
  await context.setOffline(false)
})

test('a secret ticket works both with and without an optional stamp after reopening', async ({ page }) => {
  await page.goto('/#/universe')
  await btn(page, '从空白开始').click()
  await btn(page, '随机故事').click()
  await btn(page, '秘密通道').click()
  await expect(page.locator('.draft-scenes section')).toHaveCount(4)
  await expect(btn(page, '用这个故事')).toBeInViewport({ ratio: 0.99 })
  await page.setViewportSize({ width: 375, height: 790 })
  await expect(btn(page, '用这个故事')).toBeInViewport({ ratio: 0.99 })
  await shot(page, 'secret-phone')
  await page.setViewportSize({ width: 1440, height: 940 })
  await shot(page, 'secret-plan')
  await btn(page, '用这个故事').click()
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await page.reload()
  await btn(page, '故事地图').click()
  await expect(page.getByText('2 个结局场景')).toBeVisible()
  await page.keyboard.press('Escape')
  await btn(page, '从头玩').click()
  for (const stamp of [false, true]) {
    await btn(page, '开始探索').click()
    const pieces = page.locator('.interactive-piece')
    await expect(pieces).toHaveCount(2)
    await pieces.nth(1).click()
    await expect(btn(page, '还缺一件宝贝')).toBeDisabled()
    await pieces.first().click()
    if (stamp) {
      await pieces.nth(1).click()
      await expect(page.locator('.story-bag')).toContainText('印章')
    }
    await btn(page, '完成任务').click()
    await page.getByRole('button', { name: /下一幕 · 会移动的车站/ }).click()
    await btn(page, '开始探索').click()
    await pieces.first().click()
    if (stamp) {
      await btn(page, '穿过传送门 · 地图外的车站').click()
      await expect(page.locator('.scene-info')).toContainText('第 4 幕')
    } else {
      await expect(page.locator('.scene-say')).toContainText('印章')
      await btn(page, '完成任务').click()
      await page.locator('.route-choices button').click()
      await expect(page.locator('.scene-info')).toContainText('第 3 幕')
    }
    await btn(page, '播放动画').click()
    await btn(page, '跳到幕尾').click()
    if (!stamp) await btn(page, '收好车票').click()
    await btn(page, '再玩一次').click()
    await expect(page.locator('.story-bag')).toContainText('还空着呢')
  }
})

test('directs an actor by name from a sentence, persists dialogue and the actor can be reassigned', async ({
  page,
}) => {
  await page.goto('/#/universe')
  await btn(page, '我来讲故事').click()
  await page.getByRole('button', { name: /在海底，小鱼游到左边/ }).click()
  await btn(page, '本地编排').click()
  await btn(page, '用这个故事').click()
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await page.reload()
  await btn(page, '从头玩').click()
  await btn(page, '播放动画').click()
  await expect(page.locator('.speaker-label')).toHaveText('小鱼')
  await expect(page.locator('.screen-below')).toContainText('你也来跳舞吗？')
  await btn(page, '暂停').click()
  await shot(page, 'named-actor')
  await btn(page, '回去创作').click()
  await btn(page, '玩法').click()
  const actor = page.getByLabel('动作演员')
  await actor.selectOption({ index: 2 })
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await page.reload()
  await btn(page, '从头玩').click()
  await btn(page, '播放动画').click()
  await expect(page.locator('.speaker-label')).toHaveText('星星')
})

test('an original script travels through three generated landscapes in a portable, editable book', async ({
  page,
  context,
}) => {
  await page.goto('/#/universe')
  await btn(page, '我来讲故事').click()
  await page
    .getByLabel('我的想法')
    .fill(
      '在云海浮岛，点击白云就得到车票，有了车票，点击星星就得到星光印章。然后去星环天际，星星转圈说“我来给你带路！”，我跳舞说“谢谢你！”。或者去珊瑚花园，小鱼游到右边说“水里的星星是你吗？”，我转圈说“这是我的星光印章！”',
    )
  await btn(page, '本地编排').click()
  await expect(page.locator('.draft-scenes section')).toHaveCount(3)
  await btn(page, '用这个故事').click()
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  await page.getByTitle('重命名作品').click()
  await page.getByLabel('作品名称').fill('云上的车票')
  await btn(page, '保存').click()
  await expect(btn(page, '云上的车票')).toBeVisible()
  const styles = [
    ['云海浮岛', '青柠谷', '云上的车票'],
    ['星环天际', '紫夜星', '环游星星'],
    ['珊瑚花园', '薄荷湖', '海底的倒影'],
  ]
  for (const [i, [biome, color, title]] of styles.entries()) {
    await page.locator('.take-rail .take').nth(i).click()
    await page.getByLabel('这一幕的名字').fill(title)
    await btn(page, '场景').click()
    await expect(btn(page, biome)).toHaveAttribute('aria-pressed', 'true')
    await page.getByLabel('星球颜色').getByRole('button', { name: color }).click()
    await btn(page, '剧情').click()
    if (!i) {
      for (const [n, label] of ['去星环天际', '去珊瑚花园'].entries()) {
        await btn(page, '编辑分支 ' + (n + 1)).click()
        await page.getByLabel('选项内容').fill(label)
      }
    } else {
      await page
        .getByLabel('结尾旁白')
        .fill(i === 1 ? '我把印章盖在月亮上，夜空多了一枚星星。' : '小鱼把星光带给了深海。今晚，海底也有星空。')
    }
  }
  await expect(page.locator('.save-badge')).toHaveText('已保存')
  const book = resolve('../artifacts/cloud.mori.json')
  const file = resolve('../artifacts/cloud.html')
  for (const [label, path] of [
    [/保存可编辑绘本/, book],
    [/下载可玩网页/, file],
  ] as const) {
    await btn(page, '导出故事').click()
    const dl = page.waitForEvent('download')
    await page.getByRole('button', { name: label }).click()
    await (await dl).saveAs(path)
  }
  await btn(page, '返回小小宇宙').click()
  await page.getByLabel('选择绘本文件').setInputFiles(book)
  await expect(btn(page, '云上的车票')).toBeVisible()
  await expect(page.locator('.take-rail .take')).toHaveCount(3)
  const local = await context.newPage()
  await context.setOffline(true)
  try {
    await local.goto(pathToFileURL(file).href)
    for (const label of ['去星环天际', '去珊瑚花园']) {
      await btn(local, '开始探索').click()
      await btn(local, '点一下白云').click()
      await btn(local, '点一下星星').click()
      await expect(local.locator('.story-bag')).toContainText('星光印章')
      await btn(local, '完成任务').click()
      await shot(local, 'cloud-choice')
      await btn(local, label).click()
      await btn(local, '播放动画').click()
      await btn(local, '跳到幕尾').click()
      await btn(local, '故事结束').click()
      await expect(local.locator('.won-text')).toContainText(
        label === '去星环天际' ? '印章盖在月亮上' : '海底也有星空',
      )
      await btn(local, '再玩一次').click()
    }
  } finally {
    await context.setOffline(false)
  }
})
