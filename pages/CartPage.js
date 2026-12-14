import { ROUTES } from '../config/constants.js';
import { BasePage } from './BasePage.js';

/**
 * Page Object representing the SauceDemo Shopping Cart screen (`/cart.html`).
 */
export class CartPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.itemDescriptions = page.locator('[data-test="inventory-item-desc"]');
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');
    this.itemQuantities = page.locator('[data-test="item-quantity"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  /**
   * Navigates directly to the shopping cart page.
   */
  async open() {
    await this.navigate(ROUTES.CART);
  }

  /**
   * Verifies the cart screen has loaded.
   *
   * @returns {Promise<boolean>}
   */
  async isLoaded() {
    return this.helper.isVisible(this.checkoutButton);
  }

  /**
   * Returns the number of line items currently in the cart.
   *
   * @returns {Promise<number>}
   */
  async getCartItemCount() {
    return this.helper.getCount(this.cartItems);
  }

  /**
   * Returns all product names present in the cart.
   *
   * @returns {Promise<string[]>}
   */
  async getCartItemNames() {
    return this.helper.getAllTexts(this.itemNames);
  }

  /**
   * Returns numeric prices of all items in the cart.
   *
   * @returns {Promise<number[]>}
   */
  async getCartItemPrices() {
    const rawPrices = await this.helper.getAllTexts(this.itemPrices);
    return rawPrices.map((priceText) => Number(priceText.replace(/[^0-9.]/g, '')));
  }

  /**
   * Computes the total monetary value of all items currently in the cart.
   *
   * @returns {Promise<number>}
   */
  async getCartTotal() {
    const count = await this.cartItems.count();
    let total = 0;

    for (let index = 0; index < count; index += 1) {
      const row = this.cartItems.nth(index);
      const qtyText = await this.helper.getText(row.locator('[data-test="item-quantity"]'));
      const priceText = await this.helper.getText(
        row.locator('[data-test="inventory-item-price"]')
      );
      const quantity = Number(qtyText);
      const unitPrice = Number(priceText.replace(/[^0-9.]/g, ''));
      total += quantity * unitPrice;
    }

    return Number(total.toFixed(2));
  }

  /**
   * Checks whether a given product name is currently listed in the cart.
   *
   * @param {string} productName
   * @returns {Promise<boolean>}
   */
  async isItemInCart(productName) {
    const names = await this.getCartItemNames();
    return names.includes(productName);
  }

  /**
   * Removes an item from the cart by its exact product name.
   *
   * @param {string} productName
   */
  async removeItemByName(productName) {
    const itemRow = this.filterItemByExactName(this.cartItems, productName);
    await this.helper.click(
      itemRow.locator('button[data-test^="remove"]'),
      `Remove "${productName}" from cart`
    );
  }

  /**
   * Removes multiple items sequentially from the cart.
   *
   * @param {string[]} productNames
   */
  async removeMultipleItems(productNames) {
    for (const productName of productNames) {
      await this.removeItemByName(productName);
    }
  }

  /**
   * Clicks Continue Shopping to return to the inventory catalog.
   */
  async continueShopping() {
    await this.helper.click(this.continueShoppingButton, 'Continue Shopping button');
  }

  /**
   * Proceeds to Checkout Step One.
   */
  async proceedToCheckout() {
    await this.helper.click(this.checkoutButton, 'Checkout button');
  }
}
