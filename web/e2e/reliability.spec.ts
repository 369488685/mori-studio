import { test, expect, type Page } from '@playwright/test'
const by = (p: Page, n: string) => p.getByRole('button', { name: n, exact: true })
const app = (p: Page) => p.frameLocator('iframe[title="应用预览"]')
async function coffee(page: Page) {
  await page.goto('/')
  await page
    .getByRole('button', { name: /林间咖啡/ })
    .first()
    .click()
  await by(page, '使用此模板').click()
  await expect(app(page).getByRole('heading', { name: '林间咖啡' })).toBeVisible()
  await expect(page.locator('.deskfoot button')).toContainText('3/3')
  return '/api/projects/' + page.url().split('/').at(-1)
}
test('rapid changes coalesce to the final snapshot and stale tabs can recover their own draft', async ({
  page,
  context,
}) => {
  const url = await coffee(page)
  const other = await context.newPage()
  await other.goto(page.url())
  await expect(app(other).getByRole('heading', { name: '林间咖啡' })).toBeVisible()
  let unblock!: () => void
  const waiting = new Promise<void>(resolve => {
    unblock = resolve
  })
  let calls = 0
  await page.route('**/data', async route => {
    if (route.request().method() === 'PUT' && ++calls === 1) await waiting
    await route.continue()
  })
  const buttons = app(page)
  await buttons.getByRole('button', { name: '加入燕麦拿铁' }).click()
  await expect(page.getByText('正在保存', { exact: true })).toBeVisible()
  for (let i = 0; i < 23; i++) await buttons.getByRole('button', { name: '增加燕麦拿铁' }).click()
  await expect(buttons.getByText('购物车 · 24 杯')).toBeVisible()
  await expect(by(page, '重新加载')).toBeDisabled()
  unblock()
  await expect(page.getByText('数据已同步')).toBeVisible()
  expect(calls).toBeLessThanOrEqual(3)
  expect((await (await page.request.get(url + '/data')).json()).data.cart[0]).toEqual(24)
  await app(other).getByRole('button', { name: '加入冰美式' }).click()
  await expect(other.locator('.sync-issue')).toContainText('另一个预览')
  await expect(other.getByText('数据未保存')).toBeVisible()
  const save = other.waitForEvent('download')
  await by(other, '下载草稿').click()
  expect((await save).suggestedFilename()).toContain('未同步数据')
  other.once('dialog', d => d.accept())
  await by(other, '重新加载').click()
  await expect(app(other).getByText('购物车 · 24 杯')).toBeVisible()
  await other.close()
  await page.reload()
  await expect(app(page).getByText('购物车 · 24 杯')).toBeVisible()
})
test('invalid attachment leaves no empty draft behind, plan edits survive refresh', async ({ page }) => {
  await page.goto('/')
  const files = page.getByLabel('选择参考文件')
  await files.setInputFiles({ name: '空.csv', mimeType: 'text/csv', buffer: Buffer.from('') })
  await by(page, '生成应用').click()
  await expect(page.getByRole('status')).toContainText('没有读到文字')
  expect(await (await page.request.get('/api/projects')).json()).toEqual([])
  await files.setInputFiles({
    name: '咖啡店.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('门店,销量\n阳光,7\n晨风,9'),
  })
  await by(page, '构建').click()
  await page.getByRole('button', { name: /先做计划/ }).click()
  await by(page, '生成计划').click()
  const line = page.locator('.plan textarea').first()
  await line.fill('标题改为「冬日计划」')
  await page.reload()
  await expect(line).toHaveValue('标题改为「冬日计划」')
  await by(page, '按此计划构建').click()
  await expect(app(page).getByRole('heading', { name: '冬日计划' })).toBeVisible()
})
test('guard unsaved changes, discard explicitly and revisit the current version', async ({ page }) => {
  await coffee(page)
  await page.locator('button.v-chip').first().click()
  await expect(page.locator('.deskfoot button')).toContainText('3/3')
  await by(page, '代码').click()
  await by(page, 'style.css').click()
  await page.locator('.cm-content').click()
  await page.keyboard.insertText('/* test */')
  await expect(by(page, '放弃修改')).toBeVisible()
  const current = page.url()
  const dialog = page.waitForEvent('dialog')
  await Promise.all([by(page, '返回创作台').click(), dialog.then(d => d.dismiss())])
  await expect(page).toHaveURL(current)
  await expect(by(page, '放弃修改')).toBeVisible()
  page.once('dialog', d => d.accept())
  await by(page, '放弃修改').click()
  await expect(by(page, '保存并运行')).toBeDisabled()
  await by(page, '返回创作台').click()
  await expect(page.getByLabel('描述你的想法')).toBeVisible()
})
