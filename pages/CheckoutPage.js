import { BasePage } from './BasePage.js';

/**
 * Page Object representing Checkout Step One (`/checkout-step-one.html`).
 */
export class CheckoutPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  /**
   * Verifies that Checkout Step One is displayed.
   *
   * @returns {Promise<boolean>}
   */
  async isLoaded() {
    return this.helper.isVisible(this.firstNameInput);
  }

  /**
   * Populates customer shipping information fields.
   *
   * @param {{ firstName?: string, lastName?: string, postalCode?: string }} customerInfo
   */
  async fillCustomerInformation({ firstName = '', lastName = '', postalCode = '' }) {
    if (firstName !== undefined) {
      await this.helper.fill(this.firstNameInput, firstName, 'First Name');
    }
    if (lastName !== undefined) {
      await this.helper.fill(this.lastNameInput, lastName, 'Last Name');
    }
    if (postalCode !== undefined) {
      await this.helper.fill(this.postalCodeInput, postalCode, 'Postal Code');
    }
  }

  /**
   * Clicks the Continue button to proceed to Checkout Overview.
   */
  async clickContinue() {
    await this.helper.click(this.continueButton, 'Continue checkout button');
  }

  /**
   * Clicks Cancel to return to the shopping cart.
   */
  async clickCancel() {
    await this.helper.click(this.cancelButton, 'Cancel checkout button');
  }

  /**
   * Fills customer information and submits the form.
   *
   * @param {{ firstName?: string, lastName?: string, postalCode?: string }} customerInfo
   */
  async submitInformation(customerInfo) {
    await this.fillCustomerInformation(customerInfo);
    await this.clickContinue();
  }

  /**
   * Returns the validation error text displayed on Checkout Step One.
   *
   * @returns {Promise<string>}
   */
  async getErrorMessage() {
    return this.helper.getText(this.errorMessage);
  }

  /**
   * Checks whether a validation error banner is visible.
   *
   * @returns {Promise<boolean>}
   */
  async isErrorVisible() {
    return this.helper.isVisible(this.errorMessage);
  }
}
