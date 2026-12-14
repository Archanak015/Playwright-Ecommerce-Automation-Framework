import path from 'path';
import { expect } from '@playwright/test';
import { loginTest } from './login.fixture.js';
import { LoginPage } from '../pages/LoginPage.js';
import { InventoryPage } from '../pages/InventoryPage.js';
import { ProductPage } from '../pages/ProductPage.js';
import { CartPage } from '../pages/CartPage.js';
import { CheckoutPage } from '../pages/CheckoutPage.js';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage.js';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage.js';
import { BrowserHelper } from '../utils/BrowserHelper.js';
import { APIHelper } from '../utils/APIHelper.js';
import { ScreenshotUtil } from '../utils/ScreenshotUtil.js';
import { FileUtil } from '../utils/FileUtil.js';
import { DateUtil } from '../utils/DateUtil.js';
import { Logger } from '../utils/Logger.js';
import { PATHS } from '../config/constants.js';

/**
 * Primary test fixture extending `loginTest` with all Page Objects,
 * API/Browser helpers, and automatic failure artifact collection.
 */
export const test = loginTest.extend({
  page: async ({ page }, use, testInfo) => {
    await use(page);

    if (testInfo.status !== testInfo.expectedStatus) {
      Logger.error('Test failed', {
        title: testInfo.title,
        project: testInfo.project.name,
        status: testInfo.status,
        error: testInfo.error?.message || 'Unknown error'
      });

      if (process.env.CAPTURE_SCREENSHOT_ON_FAILURE !== 'false') {
        await ScreenshotUtil.captureOnFailure(page, testInfo);
      }

      // Preserve generated trace or video into dedicated top-level folders if present
      for (const attachment of testInfo.attachments) {
        if (attachment.path && FileUtil.fileExists(attachment.path)) {
          const slug = FileUtil.sanitizeFileName(testInfo.title);
          const timestamp = DateUtil.getFileTimestamp();
          if (attachment.name === 'trace') {
            FileUtil.copyFile(
              attachment.path,
              path.join(PATHS.TRACES_DIR, `${slug}_${timestamp}.zip`)
            );
          } else if (attachment.name === 'video') {
            FileUtil.copyFile(
              attachment.path,
              path.join(PATHS.VIDEOS_DIR, `${slug}_${timestamp}.webm`)
            );
          }
        }
      }
    }
  },

  browserHelper: async ({ page }, use) => {
    await use(new BrowserHelper(page));
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },

  checkoutCompletePage: async ({ page }, use) => {
    await use(new CheckoutCompletePage(page));
  },

  apiHelper: async ({ request }, use) => {
    await use(new APIHelper(request));
  }
});

export { expect };
