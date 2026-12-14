import { ElementUtil } from './ElementUtil.js';
import { Logger } from './Logger.js';
import { WaitUtil } from './WaitUtil.js';

/**
 * Reusable browser interaction wrapper delegating DOM operations to `ElementUtil`
 * and synchronization to `WaitUtil` with contextual error reporting.
 */
export class BrowserHelper {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * Navigates to a relative or absolute URL and waits for DOM readiness.
   *
   * @param {string} urlPath
   */
  async navigateTo(urlPath) {
    try {
      Logger.debug('Navigating to URL', { urlPath });
      await this.page.goto(urlPath, { waitUntil: 'domcontentloaded' });
    } catch (error) {
      throw new Error(`Navigation to "${urlPath}" failed: ${error.message}`);
    }
  }

  /**
   * Waits for an element to be visible and clicks it.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {string} [elementName='element']
   */
  async click(locator, elementName = 'element') {
    await ElementUtil.safeClick(locator, elementName);
  }

  /**
   * Clears and fills an input field after ensuring visibility.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {string} value
   * @param {string} [fieldName='input']
   */
  async fill(locator, value, fieldName = 'input') {
    await ElementUtil.safeFill(locator, value, fieldName);
  }

  /**
   * Selects an option value from a `<select>` element.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {string} optionValue
   * @param {string} [selectName='dropdown']
   */
  async selectOption(locator, optionValue, selectName = 'dropdown') {
    await ElementUtil.selectDropdownOption(locator, optionValue, selectName);
  }

  /**
   * Retrieves trimmed inner text for a locator.
   *
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<string>}
   */
  async getText(locator) {
    return ElementUtil.getTrimmedText(locator);
  }

  /**
   * Retrieves trimmed text values for all elements matching a locator.
   *
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<string[]>}
   */
  async getAllTexts(locator) {
    return ElementUtil.getAllTrimmedTexts(locator);
  }

  /**
   * Safely checks whether a locator is currently visible without throwing on absence.
   *
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<boolean>}
   */
  async isVisible(locator) {
    return ElementUtil.isVisibleSafe(locator);
  }

  /**
   * Returns the count of elements matching the locator.
   *
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<number>}
   */
  async getCount(locator) {
    return locator.count();
  }

  /**
   * Reads an attribute from a visible element.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {string} attributeName
   * @returns {Promise<string | null>}
   */
  async getAttribute(locator, attributeName) {
    await WaitUtil.waitForVisible(locator);
    return locator.getAttribute(attributeName);
  }

  /**
   * Reloads the current page and waits for DOM content loaded.
   */
  async reload() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  /**
   * Waits until the page URL matches the provided pattern.
   *
   * @param {string | RegExp} urlPattern
   */
  async waitForUrl(urlPattern) {
    await WaitUtil.waitForUrl(this.page, urlPattern);
  }
}
