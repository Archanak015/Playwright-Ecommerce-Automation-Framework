import { PATHS } from './constants.js';
import { getEnvironmentConfig } from './environments.js';
import { FileUtil } from '../utils/FileUtil.js';
import { Logger } from '../utils/Logger.js';

/**
 * Global Playwright setup hook executed once before the test suite starts.
 * Initializes required output directories and logs environment configuration.
 */
async function globalSetup() {
  const directories = [
    PATHS.REPORTS_DIR,
    PATHS.SCREENSHOTS_DIR,
    PATHS.VIDEOS_DIR,
    PATHS.TRACES_DIR
  ];

  for (const dir of directories) {
    FileUtil.ensureDir(dir);
  }

  // Start fresh failure log per test run while keeping execution history readable
  FileUtil.writeText(PATHS.FAILURE_LOG, '');

  const envConfig = getEnvironmentConfig();
  Logger.info('Global setup initialized', {
    environment: envConfig.name,
    baseUrl: envConfig.baseUrl,
    apiBaseUrl: envConfig.apiBaseUrl,
    nodeVersion: process.version
  });
}

export default globalSetup;
