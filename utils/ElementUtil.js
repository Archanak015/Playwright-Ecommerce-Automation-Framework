import { WaitUtil } from './WaitUtil.js';

/**
 * Reusable DOM element interaction and text extraction helpers.
 */
export class ElementUtil {
  /**
   * Escapes regex metacharacters so dynamic strings can be matched literally.
   *
   * @param {string} value
   * @returns {string}
   */
  static escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Builds an exact-match regular expression for a literal string.
   *
   * @param {string} value
   * @returns {RegExp}
   */
  static exactTextRegExp(value) {
    return new RegExp(`^${this.escapeRegExp(value)}$`);
  }

  /**
   * Waits for an element to be visible and clicks it.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {string} [elementName='element']
   */
  static async safeClick(locator, elementName = 'element') {
    try {
      await WaitUtil.waitForVisible(locator);
      await locator.click();
    } catch (error) {
      throw new Error(`Failed to click ${elementName}: ${error.message}`);
    }
  }

  /**
   * Waits for an input element to be visible and populates its value.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {string} value
   * @param {string} [fieldName='input']
   */
  static async safeFill(locator, value, fieldName = 'input') {
    try {
      await WaitUtil.waitForVisible(locator);
      await locator.fill(value);
    } catch (error) {
      throw new Error(`Failed to fill ${fieldName}: ${error.message}`);
    }
  }

  /**
   * Selects an option value from a `<select>` element after waiting for visibility.
   *
   * @param {import('@playwright/test').Locator} locator
   * @param {string} optionValue
   * @param {string} [selectName='dropdown']
   */
  static async selectDropdownOption(locator, optionValue, selectName = 'dropdown') {
    try {
      await WaitUtil.waitForVisible(locator);
      await locator.selectOption(optionValue);
    } catch (error) {
      throw new Error(`Failed to select "${optionValue}" on ${selectName}: ${error.message}`);
    }
  }

  /**
   * Retrieves trimmed inner text from a visible locator.
   *
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<string>}
   */
  static async getTrimmedText(locator) {
    await WaitUtil.waitForVisible(locator);
    const text = await locator.innerText();
    return text.trim();
  }

  /**
   * Retrieves trimmed inner text values for every matching locator.
   *
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<string[]>}
   */
  static async getAllTrimmedTexts(locator) {
    const texts = await locator.allInnerTexts();
    return texts.map((value) => value.trim());
  }

  /**
   * Checks element visibility safely without throwing if absent.
   *
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<boolean>}
   */
  static async isVisibleSafe(locator) {
    try {
      return await locator.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Reads a numeric dollar amount (e.g., `$29.99` -> `29.99`) from a locator.
   *
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<number>}
   */
  static async getNumericAmount(locator) {
    const text = await this.getTrimmedText(locator);
    return Number(text.replace(/[^0-9.]/g, ''));
  }
}
