import { defineConfig, devices } from '@playwright/test';
import { getEnvironmentConfig } from './config/environments.js';
import { TIMEOUTS } from './config/constants.js';

const envConfig = getEnvironmentConfig();
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : Number(process.env.RETRIES ?? 1),
  workers: isCI ? 2 : Number(process.env.WORKERS ?? 4),
  timeout: Number(process.env.TIMEOUT ?? TIMEOUTS.TEST),
  expect: {
    timeout: Number(process.env.EXPECT_TIMEOUT ?? TIMEOUTS.EXPECT)
  },
  globalSetup: './config/globalSetup.js',
  outputDir: 'test-results',

  reporter: [
    ['list'],
    ['./reporters/CustomReporter.js'],
    [
      'html',
      {
        outputFolder: 'reports/html-report',
        open: 'never'
      }
    ],
    [
      'json',
      {
        outputFile: 'reports/test-results.json'
      }
    ],
    [
      'allure-playwright',
      {
        resultsDir: 'reports/allure-results',
        detail: true,
        suiteTitle: true,
        environmentInfo: {
          ENV: envConfig.name,
          BASE_URL: envConfig.baseUrl,
          API_BASE_URL: envConfig.apiBaseUrl,
          NODE_VERSION: process.version,
          PLATFORM: process.platform
        }
      }
    ]
  ],

  use: {
    baseURL: envConfig.baseUrl,
    headless: process.env.HEADLESS !== 'false',
    actionTimeout: TIMEOUTS.ACTION,
    navigationTimeout: TIMEOUTS.NAVIGATION,
    screenshot: 'only-on-failure',
    video: process.env.RECORD_VIDEO || 'retain-on-failure',
    trace: process.env.TRACE_MODE || 'on-first-retry',
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    launchOptions: {
      slowMo: Number(process.env.SLOW_MO ?? 0)
    }
  },

  projects: [
    {
      name: 'chromium',
      testIgnore: /.*api.*\.spec\.js/,
      use: {
        ...devices['Desktop Chrome'],
        ...(process.env.CHROMIUM_CHANNEL ? { channel: process.env.CHROMIUM_CHANNEL } : {})
      }
    },
    {
      name: 'firefox',
      testIgnore: /.*api.*\.spec\.js/,
      use: {
        ...devices['Desktop Firefox']
      }
    },
    {
      name: 'webkit',
      testIgnore: /.*api.*\.spec\.js/,
      use: {
        ...devices['Desktop Safari']
      }
    },
    {
      name: 'api',
      testMatch: /tests\/api\/.*\.spec\.js|tests\\api\\.*\.spec\.js/,
      use: {
        baseURL: envConfig.apiBaseUrl
      }
    }
  ]
});
