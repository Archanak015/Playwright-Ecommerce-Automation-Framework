import path from 'path';
import { PATHS } from '../config/constants.js';
import { DateUtil } from './DateUtil.js';
import { FileUtil } from './FileUtil.js';
import { Logger } from './Logger.js';

/**
 * Utility for capturing and attaching Playwright screenshots on demand or failure.
 */
export class ScreenshotUtil {
  /**
   * Captures a full-page screenshot into `screenshots/` and attaches it to the Playwright report.
   *
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').TestInfo} testInfo
   * @param {string} [label='screenshot']
   * @returns {Promise<string | null>}
   */
  static async captureScreenshot(page, testInfo, label = 'screenshot') {
    try {
      if (!page || page.isClosed()) {
        return null;
      }

      FileUtil.ensureDir(PATHS.SCREENSHOTS_DIR);
      const slug = FileUtil.sanitizeFileName(`${testInfo.title}_${label}`);
      const project = FileUtil.sanitizeFileName(testInfo.project?.name || 'browser');
      const filename = `${slug}_${project}_${DateUtil.getFileTimestamp()}.png`;
      const filePath = path.join(PATHS.SCREENSHOTS_DIR, filename);

      const buffer = await page.screenshot({
        path: filePath,
        fullPage: true
      });

      await testInfo.attach(label, {
        body: buffer,
        contentType: 'image/png'
      });

      Logger.info('Captured screenshot', { filePath });
      return filePath;
    } catch (error) {
      Logger.warn('Failed to capture screenshot', { error: error.message });
      return null;
    }
  }

  /**
   * Captures a failure screenshot whenever a test fails or times out.
   *
   * @param {import('@playwright/test').Page} page
   * @param {import('@playwright/test').TestInfo} testInfo
   * @returns {Promise<string | null>}
   */
  static async captureOnFailure(page, testInfo) {
    if (testInfo.status === testInfo.expectedStatus) {
      return null;
    }
    return this.captureScreenshot(page, testInfo, 'failure');
  }
}
