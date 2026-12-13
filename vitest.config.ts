import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: { '@': path.resolve('src'), '@payload-config': path.resolve('src/payload.config.ts') } },
  test: {
    environment: 'node',
    testTimeout: 30000,
    fileParallelism: false,
    env: {
      APP_ENV: 'test',
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? '',
      PAYLOAD_SECRET: 'test-secret-test-secret-test-secret-123',
    },
  },
})
