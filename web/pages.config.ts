import { defineConfig } from '@playwright/test'
import { resolve } from 'node:path'
import { existsSync } from 'node:fs'
const cached = resolve(import.meta.dirname, '../.cache/browsers')
if (existsSync(cached) && !process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = cached
const url = 'http://127.0.0.1:8134/mori-studio/'
export default defineConfig({
  testDir: 'pages-tests',
  timeout: 45000,
  workers: 2,
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: url,
    viewport: { width: 1440, height: 940 },
    locale: 'zh-CN',
    reducedMotion: 'reduce',
    actionTimeout: 9000,
    screenshot: 'only-on-failure',
  },
  expect: { timeout: 8000 },
  outputDir: '../artifacts/pages-results',
  webServer: {
    command: 'node_modules/.bin/vite preview --host 127.0.0.1 --port 8134 --strictPort --outDir ../.local/pages',
    url,
    cwd: import.meta.dirname,
    timeout: 25000,
  },
})
