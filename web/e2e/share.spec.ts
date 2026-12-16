import { test, expect, type Page } from '@playwright/test'
const by = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
for (const kind of ['app', 'world']) {
  test('share, independent remix and revoke ' + kind, async ({ page, browser }) => {
    const api = page.request
    const pid = (await (await api.post('/api/projects', { data: { kind } })).json()).id
    const p = '/api/projects/' + pid
    if (kind === 'app') {
      const gen = await api.post(p + '/run', { data: { prompt: '任务清单', base: 0 } })
      expect(await gen.text()).toContain('"n": 1')
      await api.patch(p, { data: { memory: '这段记忆只属于原创者' } })
      await api.put(p + '/data', {
        data: { revision: 0, data: { tasks: [{ id: 12, text: '不分享此条数据', done: false }] } },
      })
    }
    await page.goto('/#/' + kind + '/' + pid)
    await by(page, '分享作品').click()
    await by(page, '为 v1 创建链接').click()
    const url = await page.getByLabel('作品链接').inputValue()
    const token = url.split('/').at(-1)
    const viewer = await browser.newPage({ viewport: { width: 1300, height: 880 } })
    await viewer.goto(url)
    await expect(by(viewer, '复制并再创作')).toBeVisible()
    const shared = await (await viewer.request.get('/api/view/' + token)).text()
    expect(shared).not.toMatch(/这段记忆|不分享此条|documents|versions|project_id/)
    if (kind === 'app') {
      const preview = viewer.frameLocator('[title=分享预览]')
      await expect(preview.getByText('试试添加第一个任务')).toBeVisible()
      await expect(preview.getByText('不分享此条数据')).toHaveCount(0)
    } else {
      await by(viewer, '糖果雨').click()
      await expect(viewer.locator('.placed.momo')).toHaveAttribute('data-size', '1.42')
      await viewer.screenshot({ path: '../artifacts/share-world.png' })
    }
    await by(viewer, '复制并再创作').click()
    await expect(viewer).toHaveURL(new RegExp('/#/' + kind + '/[a-f0-9]{32}$'))
    await expect(viewer.locator('.project-name')).toContainText('再创作')
    const copy = viewer.url().split('/').at(-1)
    expect(copy).not.toBe(pid)
    expect((await viewer.request.get(p)).status()).toBe(404)
    const myCopy = await (await viewer.request.get('/api/projects/' + copy)).json()
    expect(myCopy.memory).toBe('')
    await by(page, '撤回链接').click()
    await expect(page.getByLabel('作品链接')).toHaveCount(0)
    await viewer.goto(url)
    await expect(viewer.getByText(/链接已失效/)).toBeVisible()
    await viewer.close()
  })
}
