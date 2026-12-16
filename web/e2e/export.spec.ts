import { test, expect } from '@playwright/test'
import { unzipSync, strFromU8 } from 'fflate'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
test('exported project rebuilds from source, serves CRUD and rejects invalid records', async ({
  page,
  context,
}) => {
  const api = page.request
  const pid = (await (await api.post('/api/projects', { data: { kind: 'app' } })).json()).id
  const base = '/api/projects/' + pid
  await api.post(base + '/run', { data: { base: 0, prompt: '任务清单' } })
  await page.goto('/#/app/' + pid)
  await page.getByRole('button', { name: '导出', exact: true }).click()
  const dl = page.waitForEvent('download')
  await page.getByRole('button', { name: /全栈项目/ }).click()
  const file = path.resolve('../artifacts/tasks.zip')
  await (await dl).saveAs(file)
  const pkg = unzipSync(fs.readFileSync(file))
  const cwd = fs.mkdtempSync(path.resolve('node_modules/.mori-check-'))
  try {
    for (const [name, data] of Object.entries(pkg)) {
      expect(name).toMatch(/^\.?[\w.-]+$/)
      fs.writeFileSync(path.join(cwd, name), data)
    }
    expect(strFromU8(pkg['README.md'])).toContain('npm run build')
    expect(strFromU8(pkg['main.py'])).toContain('/api/records/tasks')
    fs.writeFileSync(path.join(cwd, 'App.jsx'), strFromU8(pkg['App.jsx']).replace('计划小站', '独立工程'))
    execFileSync('npm', ['run', 'build'], { cwd, timeout: 30000 })
    const local = await context.newPage()
    await local.goto(pathToFileURL(path.join(cwd, 'index.html')).href)
    const preview = local.frameLocator('iframe[title="应用预览"]')
    await expect(preview.getByRole('heading', { name: '独立工程' })).toBeVisible()
    await preview.getByPlaceholder('接下来想完成什么？').fill('添加一条离线任务')
    await preview.getByRole('button', { name: '＋ 添加', exact: true }).click()
    await expect(preview.getByText('添加一条离线任务')).toBeVisible()
    await local.reload()
    await expect(preview.getByText('添加一条离线任务')).toBeVisible()
    await local.close()
    const check = String.raw`
from fastapi.testclient import TestClient
import main
c=TestClient(main.app)
assert c.get("/").status_code==200
t="/api/records/tasks"
assert c.get(t).json()["revision"]==0
assert c.post(t,json={"row":{},"revision":0}).status_code==422
row={"id":51,"text":"导出包测试","done":False}
assert c.post(t,json={"row":row,"revision":0}).status_code==200
assert c.post(t,json={"row":row,"revision":1}).status_code==422
row["done"]=True
assert c.put(t+"/2",json={"revision":1,"row":row}).json()["revision"]==2
assert c.get("/api/data").json()["data"]["tasks"][2]["done"]==True
assert c.delete(t+"/2?revision=2").json()["revision"]==3
assert c.get("/openapi.json").status_code==200
`
    execFileSync(path.resolve('../.venv/bin/python'), ['-c', check], { cwd, timeout: 25000 })
  } finally {
    fs.rmSync(cwd, { force: true, recursive: true })
  }
})
