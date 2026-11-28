import { defineConfig } from '@playwright/test'
import process from 'node:process'

const built = process.env.PLAYWRIGHT_BUILD === '1'
const port = process.env.PLAYWRIGHT_PORT || (built ? '5188' : '5173')
const baseURL = 'http://127.0.0.1:' + port

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: built ? 'npm run preview -- --port ' + port + ' --strictPort' : 'npm run dev -- --port ' + port + ' --strictPort',
    url: baseURL,
    reuseExistingServer: !built,
  },
})
