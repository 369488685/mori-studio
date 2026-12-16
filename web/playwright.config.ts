import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from '@playwright/test'
const cached = resolve('../.cache/browsers')
if (existsSync(cached) && !process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = cached
const baseURL = process.env.MORI_TEST_BASE || 'http://127.0.0.1:8131'
export default defineConfig({
  testDir: 'e2e',
  timeout: 320000,
  workers: 1,
  reporter: 'list',
  expect: { timeout: 22000 },
  use: {
    baseURL,
    channel: process.env.MORI_BROWSER || undefined,
    viewport: { width: 1440, height: 940 },
    screenshot: 'only-on-failure',
    actionTimeout: 45000,
    locale: 'zh-CN',
    reducedMotion: 'reduce',
    launchOptions: { args: ['--disable-gpu', '--disable-background-timer-throttling'] },
  },
  outputDir: '../artifacts/test-results',
  webServer: process.env.MORI_TEST_BASE
    ? undefined
    : {
        command: 'cd .. && .venv/bin/python -m scripts.test_server',
        url: baseURL + '/api/status',
        timeout: 45000,
        reuseExistingServer: false,
      },
})
