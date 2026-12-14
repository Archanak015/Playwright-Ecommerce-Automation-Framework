import { BasePage } from './BasePage.js';
import { WaitUtil } from '../utils/WaitUtil.js';

/**
 * Page Object representing the Order Confirmation screen (`/checkout-complete.html`).
 */
export class CheckoutCompletePage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.completeHeader = page.locator('[data-test="complete-header"]');
    this.completeText = page.locator('[data-test="complete-text"]');
    this.ponyExpressImage = page.locator('[data-test="pony-express"]');
    this.backHomeButton = page.locator('[data-test="back-to-products"]');
  }

  /**
   * Verifies that the Checkout Complete page is visible.
   *
   * @returns {Promise<boolean>}
   */
  async isLoaded() {
    return this.helper.isVisible(this.completeHeader);
  }

  /**
   * Returns the main thank-you heading text.
   *
   * @returns {Promise<string>}
   */
  async getCompleteHeader() {
    return this.helper.getText(this.completeHeader);
  }

  /**
   * Returns the order dispatch confirmation body text.
   *
   * @returns {Promise<string>}
   */
  async getCompleteMessage() {
    return this.helper.getText(this.completeText);
  }

  /**
   * Verifies the order confirmation illustration is visible.
   *
   * @returns {Promise<boolean>}
   */
  async isConfirmationImageVisible() {
    try {
      await WaitUtil.waitForVisible(this.ponyExpressImage);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Clicks Back Home to return to the inventory catalog.
   */
  async backToProducts() {
    await this.helper.click(this.backHomeButton, 'Back Home button');
  }
}
