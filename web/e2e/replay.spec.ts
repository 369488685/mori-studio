import { test, expect } from '@playwright/test'
test('saved cloud output is labelled and has real source changes', async ({ page }) => {
  const cloudCalls: string[] = []
  page.on('request', r => {
    if (r.url().includes('/run')) cloudCalls.push(r.url())
  })
  const btn = (name: string) => page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await btn('生成回放').click()
  await btn('打开两版应用').click()
  await expect(page.getByText('已保存 · v2')).toBeVisible()
  const app = page.frameLocator('iframe[title="应用预览"]')
  await app.getByRole('button', { name: '加一杯' }).click()
  await app.getByRole('button', { name: '加一杯' }).click()
  await expect(app.locator('.amount strong')).toHaveText('¥40')
  await expect(page.locator('.deskfoot button')).toContainText('4/4')
  await page.screenshot({ path: '../artifacts/replay.png' })
  await btn('版本历史').click()
  await btn('比较源码').click()
  await expect(page.locator('.file-diffs')).toContainText('subtotal')
  await page.screenshot({ path: '../artifacts/diff.png' })
  expect(cloudCalls).toEqual([])
})
