import path from 'path';
import { test as base } from '@playwright/test';
import { PATHS } from '../config/constants.js';
import { DateUtil } from '../utils/DateUtil.js';
import { FileUtil } from '../utils/FileUtil.js';
import { Logger } from '../utils/Logger.js';
import { ScreenshotUtil } from '../utils/ScreenshotUtil.js';

/**
 * Browser-level fixtures providing isolated `browserContext` and `browserPage`
 * with automatic failure screenshots, trace archiving, and video preservation.
 */
export const browserTest = base.extend({
  browserContext: async ({ browser }, use, testInfo) => {
    FileUtil.ensureDir(PATHS.VIDEOS_DIR);
    FileUtil.ensureDir(PATHS.TRACES_DIR);

    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: {
        dir: PATHS.VIDEOS_DIR,
        size: { width: 1280, height: 720 }
      }
    });

    await context.tracing.start({
      screenshots: true,
      snapshots: true,
      sources: true
    });

    await use(context);

    const failed = testInfo.status !== testInfo.expectedStatus;
    if (failed) {
      const traceName = `${FileUtil.sanitizeFileName(testInfo.title)}_${DateUtil.getFileTimestamp()}.zip`;
      const tracePath = path.join(PATHS.TRACES_DIR, traceName);
      await context.tracing.stop({ path: tracePath });
      Logger.error('Saved failure trace', { test: testInfo.title, tracePath });
    } else {
      await context.tracing.stop();
    }

    await context.close();
  },

  browserPage: async ({ browserContext }, use, testInfo) => {
    const page = await browserContext.newPage();
    await use(page);

    const failed = testInfo.status !== testInfo.expectedStatus;
    if (failed) {
      await ScreenshotUtil.captureOnFailure(page, testInfo);
      const video = page.video();
      if (video) {
        try {
          const videoPath = await video.path();
          Logger.error('Recorded failure video', { test: testInfo.title, videoPath });
        } catch {
          // Video path may be unavailable if the page crashed before recording started
        }
      }
    }
  }
});
