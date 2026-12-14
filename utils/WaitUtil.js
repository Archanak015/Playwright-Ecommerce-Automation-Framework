import { expect } from '@playwright/test';
import { TIMEOUTS } from '../config/constants.js';
import { Logger } from './Logger.js';

/**
 * Generic deterministic wait utilities built on Playwright's event-driven waits
 * and `expect.poll` — never uses hardcoded sleeps.
 */
export class WaitUtil {
  /**
   * Waits for an element locator to become visible.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {number} [timeout=TIMEOUTS.ACTION]
   */
  static async waitForVisible(locator, timeout = TIMEOUTS.ACTION) {
    await locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Waits for an element locator to become hidden or detached.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {number} [timeout=TIMEOUTS.ACTION]
   */
  static async waitForHidden(locator, timeout = TIMEOUTS.ACTION) {
    await locator.waitFor({ state: 'hidden', timeout });
  }

  /**
   * Waits for the page URL to match the specified string or regex pattern.
   *
   * @param {import('@playwright/test').Page} page
   * @param {string | RegExp} urlPattern
   * @param {number} [timeout=TIMEOUTS.NAVIGATION]
   */
  static async waitForUrl(page, urlPattern, timeout = TIMEOUTS.NAVIGATION) {
    await page.waitForURL(urlPattern, { timeout });
  }

  /**
   * Waits for the page load state (`domcontentloaded`, `load`, or `networkidle`).
   *
   * @param {import('@playwright/test').Page} page
   * @param {'domcontentloaded'|'load'|'networkidle'} [state='domcontentloaded']
   * @param {number} [timeout=TIMEOUTS.NAVIGATION]
   */
  static async waitForPageLoad(page, state = 'domcontentloaded', timeout = TIMEOUTS.NAVIGATION) {
    await page.waitForLoadState(state, { timeout });
  }

  /**
   * Polls an async condition function until it matches `expectedValue`.
   *
   * @template T
   * @param {() => Promise<T>} conditionFn
   * @param {T} expectedValue
   * @param {{ timeout?: number, message?: string }} [options={}]
   */
  static async waitUntilEquals(conditionFn, expectedValue, options = {}) {
    const timeout = options.timeout ?? TIMEOUTS.EXPECT;
    Logger.debug('Polling condition', { message: options.message || 'waitUntilEquals', timeout });
    await expect
      .poll(conditionFn, {
        timeout,
        message: options.message
      })
      .toEqual(expectedValue);
  }
}
