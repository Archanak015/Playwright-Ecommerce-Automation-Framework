import { expect } from '@playwright/test';
import { Logger } from './Logger.js';

/**
 * Centralized assertion helpers providing descriptive error context and structured debug logging.
 */
export class AssertionHelper {
  /**
   * Asserts that the current page URL matches the expected path or pattern.
   *
   * @param {import('@playwright/test').Page} page
   * @param {string | RegExp} expectedUrl
   */
  static async assertUrl(page, expectedUrl) {
    Logger.debug('Asserting page URL', { expectedUrl: String(expectedUrl) });
    await expect(page).toHaveURL(expectedUrl);
  }

  /**
   * Asserts that a locator is visible in the DOM.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {string} [label='element']
   */
  static async assertVisible(locator, label = 'element') {
    await expect(locator, `Expected ${label} to be visible`).toBeVisible();
  }

  /**
   * Asserts that a locator is hidden or absent from the DOM.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {string} [label='element']
   */
  static async assertHidden(locator, label = 'element') {
    await expect(locator, `Expected ${label} to be hidden`).toBeHidden();
  }

  /**
   * Asserts exact trimmed text equality on a locator.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {string} expectedText
   */
  static async assertTextEquals(locator, expectedText) {
    await expect(locator).toHaveText(expectedText);
  }

  /**
   * Asserts an HTTP response status code matches one of the allowed statuses.
   *
   * @param {number} actualStatus
   * @param {number | number[]} expectedStatuses
   */
  static assertHttpStatus(actualStatus, expectedStatuses) {
    const allowed = Array.isArray(expectedStatuses) ? expectedStatuses : [expectedStatuses];
    expect(
      allowed,
      `Expected HTTP status in [${allowed.join(', ')}], received ${actualStatus}`
    ).toContain(actualStatus);
  }

  /**
   * Asserts that an API response latency stays within the configured SLA threshold.
   *
   * @param {number} actualMs
   * @param {number} maxMs
   */
  static assertResponseTimeWithin(actualMs, maxMs) {
    expect(actualMs, `Response time ${actualMs}ms exceeded SLA of ${maxMs}ms`).toBeLessThan(maxMs);
  }

  /**
   * Asserts that Ajv schema validation succeeded with zero schema violations.
   *
   * @param {{ valid: boolean, errors: string[] }} validationResult
   */
  static assertSchemaValid(validationResult) {
    expect(
      validationResult.valid,
      `Schema validation failed: ${validationResult.errors.join('; ')}`
    ).toBe(true);
  }
}
