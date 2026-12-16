import { test, expect, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const by = (p: Page, n: string) => p.getByRole('button', { name: n, exact: true })
const preview = (p: Page) => p.frameLocator('iframe[title="应用预览"]')
async function local(p: Page, template: string) {
  const id = (await (await p.request.post('/api/projects', { data: { kind: 'app' } })).json()).id
  const run = await p.request.post('/api/projects/' + id + '/run', {
    data: { prompt: '创建应用', base: 0, template },
  })
  expect(await run.text()).toContain('"done"')
  await p.goto('/#/app/' + id)
  return '/api/projects/' + id
}
test('image slots preserve originals in previous versions and work offline', async ({ page, context }) => {
  const api = await local(page, 'portfolio')
  await by(page, '图片素材').click()
  await page.getByLabel('上传图片 夕阳之下').setInputFiles(resolve('public/art/set-shore.webp'))
  await page.getByLabel('上传图片 山间的雾').setInputFiles(resolve('public/art/set-snow.webp'))
  await page.getByLabel('上传图片 浮光').setInputFiles(resolve('public/art/set-ocean.webp'))
  await page.getByLabel('上传图片 湖畔来信').setInputFiles(resolve('public/art/set-forest.webp'))
  await expect(page.getByText(/4 \/ 12 张/)).toBeVisible()
  await page.screenshot({ path: '../artifacts/image-slots.png' })
  await by(page, '保存图片').click()
  await expect(page.getByText('已保存 · v2')).toBeVisible()
  const scene = preview(page).getByAltText('夕阳之下')
  await expect(scene).toHaveAttribute('src', /^data:image/)
  await page.reload()
  await expect(scene).toBeVisible()
  const old = (await (await page.request.get(api + '?n=1')).json()).payload
  expect(old.images).toEqual({})
  await page.screenshot({ path: '../artifacts/pictures.png' })
  await by(page, '导出').click()
  const dl = page.waitForEvent('download')
  await page.getByText('可运行网页').click()
  const file = resolve('../artifacts/portfolio.html')
  await (await dl).saveAs(file)
  const localPage = await context.newPage()
  await context.setOffline(true)
  await localPage.goto(pathToFileURL(file).href)
  const offline = localPage.frameLocator('iframe').getByAltText('夕阳之下')
  await offline.evaluate((el: HTMLImageElement) => el.decode())
  await expect(offline).toBeVisible()
  await context.setOffline(false)
})
test('mobile probes fill and submit a form then check the completed list in an empty test context', async ({
  page,
}) => {
  const api = await local(page, 'tasks')
  await expect(page.locator('.deskfoot button')).toContainText('3/3')
  await page.locator('.deskfoot button').click()
  await expect(page.getByText(/手机 390px/)).toBeVisible()
  await page.screenshot({ path: '../artifacts/probe.png' })
  await page.keyboard.press('Escape')
  await expect(preview(page).getByText('周末看星星')).toHaveCount(0)
  const info = (await (await page.request.get(api)).json()).payload
  info.checks[1].actions[1].label = '不存在的操作'
  await page.request.post(api + '/edit', { data: { base: 1, code: info } })
  await page.reload()
  await expect(page.locator('.deskfoot button')).toContainText('2/3')
  await page.locator('.deskfoot button').click()
  await expect(page.getByText(/第 2 步 · 未找到可操作/)).toBeVisible()
})
