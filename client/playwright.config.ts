import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 240_000,
  use: {
    baseURL: 'http://localhost:5180',
    viewport: { width: 1280, height: 720 },
    launchOptions: { args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
  },
  webServer: { command: 'npm run dev', url: 'http://localhost:5180', reuseExistingServer: true, timeout: 60_000 },
});
