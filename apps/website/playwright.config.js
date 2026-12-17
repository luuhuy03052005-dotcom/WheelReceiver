import path from 'node:path';
import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const localMsPlaywright = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
const chromiumExe = path.join(localMsPlaywright, 'chromium-1248/chrome-win64/chrome.exe');
const webkitExe = path.join(localMsPlaywright, 'webkit-2388/Playwright.exe');

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.js',
  timeout: 30000,
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4177',
    trace: 'off'
  },
  webServer: {
    command: 'node server/index.js',
    env: { PORT: '4177', GEMINI_API_KEY: '' },
    url: 'http://127.0.0.1:4177/api/health',
    reuseExistingServer: false,
    timeout: 15000
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: {
          ...(fs.existsSync(chromiumExe) ? { executablePath: chromiumExe } : {}),
          args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl']
        }
      }
    },
    ...(fs.existsSync(webkitExe)
      ? [
          {
            name: 'webkit',
            use: {
              browserName: 'webkit',
              launchOptions: { executablePath: webkitExe }
            }
          }
        ]
      : [])
  ]
});
