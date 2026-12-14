import { BasePage } from './BasePage.js';

/**
 * Page Object representing Checkout Step Two / Order Overview (`/checkout-step-two.html`).
 */
export class CheckoutOverviewPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');
    this.subtotalLabel = page.locator('[data-test="subtotal-label"]');
    this.taxLabel = page.locator('[data-test="tax-label"]');
    this.totalLabel = page.locator('[data-test="total-label"]');
    this.paymentInfoValue = page.locator('[data-test="payment-info-value"]');
    this.shippingInfoValue = page.locator('[data-test="shipping-info-value"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
  }

  /**
   * Verifies that the Checkout Overview page is visible.
   *
   * @returns {Promise<boolean>}
   */
  async isLoaded() {
    return this.helper.isVisible(this.finishButton);
  }

  /**
   * Returns product names summarized on the order overview.
   *
   * @returns {Promise<string[]>}
   */
  async getItemNames() {
    return this.helper.getAllTexts(this.itemNames);
  }

  /**
   * Returns the count of line items in the checkout summary.
   *
   * @returns {Promise<number>}
   */
  async getItemCount() {
    return this.helper.getCount(this.cartItems);
  }

  /**
   * Parses the Item total subtotal dollar amount.
   *
   * @returns {Promise<number>}
   */
  async getSubtotalAmount() {
    const text = await this.helper.getText(this.subtotalLabel);
    return Number(text.replace(/[^0-9.]/g, ''));
  }

  /**
   * Parses the Tax dollar amount.
   *
   * @returns {Promise<number>}
   */
  async getTaxAmount() {
    const text = await this.helper.getText(this.taxLabel);
    return Number(text.replace(/[^0-9.]/g, ''));
  }

  /**
   * Parses the final Total dollar amount.
   *
   * @returns {Promise<number>}
   */
  async getTotalAmount() {
    const text = await this.helper.getText(this.totalLabel);
    return Number(text.replace(/[^0-9.]/g, ''));
  }

  /**
   * Returns the payment information text.
   *
   * @returns {Promise<string>}
   */
  async getPaymentInformation() {
    return this.helper.getText(this.paymentInfoValue);
  }

  /**
   * Returns the shipping carrier information text.
   *
   * @returns {Promise<string>}
   */
  async getShippingInformation() {
    return this.helper.getText(this.shippingInfoValue);
  }

  /**
   * Completes the order by clicking Finish.
   */
  async finishCheckout() {
    await this.helper.click(this.finishButton, 'Finish checkout button');
  }

  /**
   * Cancels the overview step and returns to the inventory page.
   */
  async cancelCheckout() {
    await this.helper.click(this.cancelButton, 'Cancel overview button');
  }
}
