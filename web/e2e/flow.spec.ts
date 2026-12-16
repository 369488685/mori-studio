import { test, expect, type Page } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const by = (p: Page, s: string) => p.getByRole('button', { name: s, exact: true })
const frame = (p: Page) => p.frameLocator('iframe[title="应用预览"]')
async function prepare(page: Page, kind: string, template = 'coffee') {
  const api = page.request
  const pid = (await (await api.post('/api/projects', { data: { kind } })).json()).id
  if (kind === 'app') {
    const res = await api.post('/api/projects/' + pid + '/run', {
      data: { base: 0, prompt: '构建模板', template },
    })
    expect(await res.text()).toContain('"done"')
  }
  await page.goto('/#/' + kind + '/' + pid)
  return '/api/projects/' + pid
}
test.beforeEach(({ page }) => {
  page.on('pageerror', e => console.error('pageerror', e.stack))
})
test('edit a literal from the preview and verify the versioned source', async ({ page }) => {
  const api = await prepare(page, 'app')
  const heading = frame(page).getByRole('heading', { name: '林间咖啡' })
  await expect(heading).toBeVisible()
  await by(page, '选中元素修改').click()
  await heading.click()
  await page.getByLabel('元素文字').fill('青柠咖啡馆')
  await page.getByLabel('字号').fill('38')
  const updated = frame(page).getByRole('heading', { name: '青柠咖啡馆' })
  await expect(updated).toHaveCSS('font-size', '38px')
  await page.screenshot({ path: '../artifacts/visual.png' })
  await by(page, '应用修改').click()
  await expect(page.getByText('已保存 · v2')).toBeVisible()
  await page.reload()
  await expect(updated).toHaveCSS('font-size', '38px')
  const doc = await (await page.request.get(api)).json()
  expect(doc.payload.jsx).toContain('青柠咖啡馆')
  expect(doc.payload.css).toContain('38px!important')
  await expect(page.locator('.deskfoot button')).toContainText('3/3')
  await by(page, '代码').click()
  await by(page, 'style.css').click()
  const content = page.locator('.cm-content')
  await content.click()
  await content.press('ControlOrMeta+End')
  await content.press('End')
  await page.keyboard.insertText('\nh1 {letter-spacing: 4px !important;}')
  await by(page, '保存并运行').click()
  await expect(page.getByText('已保存 · v3')).toBeVisible()
  await expect(updated).toHaveCSS('letter-spacing', '4px')
})
test('world experiment and doodle persist, export works without internet', async ({ page, context }) => {
  const api = await prepare(page, 'world')
  const bunny = page.locator('.placed.momo')
  await by(page, '糖果雨').click()
  await expect(bunny).toHaveAttribute('data-size', '1.42')
  await by(page, '回家').click()
  await expect(page.locator('.fairy')).toContainText('进不了门')
  await page.getByLabel('告诉小岛一条法则').fill('吃到胡萝卜就变小')
  await by(page, '施放魔法').click()
  await expect(page.getByText('缩小一点', { exact: true })).toBeVisible()
  await by(page, '胡萝卜').click()
  await expect.poll(async () => Number(await bunny.getAttribute('data-size'))).toBeLessThan(1)
  await by(page, '回家').click()
  await expect(page.locator('.fairy')).toContainText('到家了')
  await by(page, '魔法揭秘').click()
  await expect(page.locator('pre')).toContainText('"carrot", "shrink"')
  await page.keyboard.press('Escape')
  await by(page, '画伙伴').click()
  const board = page.getByLabel('生命画板')
  await expect(board).toBeVisible()
  await by(page, '蓝色').click()
  const box = (await board.boundingBox())!
  const move = (x: number, y: number) => page.mouse.move(box.x + box.width * x, box.y + box.height * y)
  await move(0.34, 0.3)
  await page.mouse.down()
  for (const [x, y] of [
    [0.33, 0.05],
    [0.46, 0.3],
    [0.61, 0.27],
    [0.7, 0.06],
    [0.75, 0.61],
    [0.65, 0.86],
    [0.41, 0.9],
    [0.29, 0.7],
    [0.34, 0.3],
  ])
    await move(x, y)
  await page.mouse.up()
  await by(page, '撤销').click()
  await by(page, '重做').click()
  for (const [x, y] of [
    [0.43, 0.52],
    [0.61, 0.52],
  ]) {
    await move(x, y)
    await page.mouse.down()
    await move(x, y + 0.06)
    await page.mouse.up()
  }
  await move(0.48, 0.68)
  await page.mouse.down()
  await move(0.52, 0.73)
  await move(0.56, 0.68)
  await page.mouse.up()
  await page.getByLabel('伙伴名字').fill('蓝蓝')
  await page.screenshot({ path: '../artifacts/doodle.png' })
  await by(page,'美化预览').click()
  await by(page, '带它上岛').click()
  await expect(page.locator('button.placed.doodle')).toBeVisible()
  await page.reload()
  await expect(page.locator('button.placed.doodle')).toHaveAttribute('aria-label', '蓝蓝')
  const doc = await (await page.request.get(api)).json()
  expect(doc.payload.rules).toHaveLength(5)
  expect(doc.payload.things[1].image).toMatch(/^data:image\/png/)
  const dl = page.waitForEvent('download')
  await by(page, '导出小岛').click()
  const destination = path.resolve('../artifacts/island.html')
  await (await dl).saveAs(destination)
  const other = await context.newPage()
  await other.goto(pathToFileURL(destination).href)
  await expect(other.locator('.placed.doodle')).toHaveAttribute('aria-label', '蓝蓝')
  await by(other, '糖果雨').click()
  await expect(other.locator('.placed.momo')).toHaveAttribute('data-size', '1.42')
  await other.close()
})
