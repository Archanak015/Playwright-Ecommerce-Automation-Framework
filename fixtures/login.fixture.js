import { browserTest } from './browser.fixture.js';
import { LoginPage } from '../pages/LoginPage.js';
import { InventoryPage } from '../pages/InventoryPage.js';
import { FileUtil } from '../utils/FileUtil.js';

const usersData = FileUtil.readJson('test-data/users.json');

/**
 * Authentication fixtures exposing `loginAs` helper and pre-authenticated
 * `authenticatedPage` / `authenticatedUser` contexts.
 */
export const loginTest = browserTest.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  /**
   * Reusable helper function to log in as any named user profile from `users.json`.
   */
  loginAs: async ({ page }, use) => {
    const authenticate = async (userKey = 'standardUser') => {
      const credentials = usersData[userKey];
      if (!credentials) {
        throw new Error(`Unknown user profile "${userKey}" in test-data/users.json`);
      }
      const loginPage = new LoginPage(page);
      await loginPage.open();
      await loginPage.login(credentials.username, credentials.password);
      return credentials;
    };
    await use(authenticate);
  },

  /**
   * Pre-authenticated page logged in as `standardUser`, ready on the Inventory page.
   */
  authenticatedPage: async ({ page }, use) => {
    const { username, password } = usersData.standardUser;
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(username, password);

    const inventoryPage = new InventoryPage(page);
    await inventoryPage.isLoaded();
    await use(page);
  },

  /**
   * Convenience fixture returning the authenticated user metadata alongside active InventoryPage.
   */
  authenticatedUser: async ({ authenticatedPage }, use) => {
    await use({
      user: usersData.standardUser,
      page: authenticatedPage,
      inventoryPage: new InventoryPage(authenticatedPage)
    });
  }
});
