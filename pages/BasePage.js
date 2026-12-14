import { BrowserHelper } from '../utils/BrowserHelper.js';
import { ElementUtil } from '../utils/ElementUtil.js';

/**
 * Shared BasePage encapsulating common header locators, navigation,
 * cart badge reading, and reusable item-card filtering across all SauceDemo pages.
 */
export class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.helper = new BrowserHelper(page);

    // Common SauceDemo header locators shared across authenticated pages
    this.pageTitle = page.locator('[data-test="title"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
  }

  /**
   * Navigates to the given path relative to `baseURL`.
   *
   * @param {string} routePath
   */
  async navigate(routePath) {
    await this.helper.navigateTo(routePath);
  }

  /**
   * Returns the page header title text (`[data-test="title"]`).
   *
   * @returns {Promise<string>}
   */
  async getPageTitle() {
    return this.helper.getText(this.pageTitle);
  }

  /**
   * Opens the shopping cart page via the header cart icon.
   */
  async goToCart() {
    await this.helper.click(this.cartLink, 'shopping cart link');
  }

  /**
   * Returns the numeric badge count displayed on the cart icon, or 0 if hidden.
   *
   * @returns {Promise<number>}
   */
  async getCartBadgeCount() {
    const visible = await this.helper.isVisible(this.cartBadge);
    if (!visible) {
      return 0;
    }
    const text = await this.helper.getText(this.cartBadge);
    return Number(text);
  }

  /**
   * Filters a list of `[data-test="inventory-item"]` cards by exact item name.
   *
   * @param {import('@playwright/test').Locator} listLocator
   * @param {string} productName
   * @returns {import('@playwright/test').Locator}
   */
  filterItemByExactName(listLocator, productName) {
    const exactMatcher = ElementUtil.exactTextRegExp(productName);
    return listLocator.filter({
      has: this.page.locator('[data-test="inventory-item-name"]', { hasText: exactMatcher })
    });
  }
}
