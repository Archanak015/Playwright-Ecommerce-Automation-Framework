import { ROUTES } from '../config/constants.js';
import { BasePage } from './BasePage.js';

/**
 * Page Object representing the SauceDemo authentication screen.
 */
export class LoginPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // Encapsulated Playwright Locators
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
    this.errorCloseButton = page.locator('[data-test="error-button"]');
    this.loginLogo = page.locator('.login_logo');
  }

  /**
   * Navigates to the login page.
   */
  async open() {
    await this.navigate(ROUTES.LOGIN);
  }

  /**
   * Enters the username into the username field.
   *
   * @param {string} username
   */
  async fillUsername(username) {
    await this.helper.fill(this.usernameInput, username, 'username input');
  }

  /**
   * Enters the password into the password field.
   *
   * @param {string} password
   */
  async fillPassword(password) {
    await this.helper.fill(this.passwordInput, password, 'password input');
  }

  /**
   * Clicks the Login submit button.
   */
  async clickLogin() {
    await this.helper.click(this.loginButton, 'login button');
  }

  /**
   * Performs a complete login flow with the given credentials.
   *
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    if (username !== undefined && username !== null) {
      await this.fillUsername(username);
    }
    if (password !== undefined && password !== null) {
      await this.fillPassword(password);
    }
    await this.clickLogin();
  }

  /**
   * Returns the visible authentication error text.
   *
   * @returns {Promise<string>}
   */
  async getErrorMessage() {
    return this.helper.getText(this.errorMessage);
  }

  /**
   * Checks whether an authentication error banner is currently displayed.
   *
   * @returns {Promise<boolean>}
   */
  async isErrorVisible() {
    return this.helper.isVisible(this.errorMessage);
  }

  /**
   * Dismisses the error banner by clicking its close button.
   */
  async dismissError() {
    await this.helper.click(this.errorCloseButton, 'error dismiss button');
  }

  /**
   * Verifies that the login form is visible on the page.
   *
   * @returns {Promise<boolean>}
   */
  async isLoginPageDisplayed() {
    const logoVisible = await this.helper.isVisible(this.loginLogo);
    const buttonVisible = await this.helper.isVisible(this.loginButton);
    return logoVisible && buttonVisible;
  }
}
