import { test, expect } from '../../fixtures/test.fixture.js';
import { PAGE_TITLES, ROUTES } from '../../config/constants.js';
import { FileUtil } from '../../utils/FileUtil.js';
import { RandomData } from '../../utils/RandomData.js';

const users = FileUtil.readJson('test-data/users.json');

test.describe('Authentication & Login Suite', { tag: ['@login', '@regression'] }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test(
    'Valid Login - Standard user logs in successfully',
    { tag: ['@smoke', '@sanity'] },
    async ({ page, loginPage, inventoryPage }) => {
      await loginPage.login(users.standardUser.username, users.standardUser.password);

      await expect(page).toHaveURL(new RegExp(ROUTES.INVENTORY));
      await expect(inventoryPage.pageTitle).toHaveText(PAGE_TITLES.INVENTORY);
      expect(await inventoryPage.isLoaded()).toBe(true);
    }
  );

  test(
    'Invalid Login - Displays error for incorrect credentials',
    { tag: ['@smoke'] },
    async ({ loginPage }) => {
      const randomInvalid = RandomData.generateInvalidCredentials();
      await loginPage.login(randomInvalid.username, randomInvalid.password);

      await expect(loginPage.errorMessage).toBeVisible();
      expect(await loginPage.getErrorMessage()).toBe(users.expectedErrors.invalidCredentials);
    }
  );

  test('Invalid Login - Displays error for static invalid test user', async ({ loginPage }) => {
    await loginPage.login(users.invalidUser.username, users.invalidUser.password);

    await expect(loginPage.errorMessage).toBeVisible();
    expect(await loginPage.getErrorMessage()).toBe(users.expectedErrors.invalidCredentials);
  });

  test('Empty Username - Displays required username validation error', async ({ loginPage }) => {
    await loginPage.login(users.emptyFields.username, users.standardUser.password);

    await expect(loginPage.errorMessage).toBeVisible();
    expect(await loginPage.getErrorMessage()).toBe(users.expectedErrors.emptyUsername);
  });

  test('Empty Password - Displays required password validation error', async ({ loginPage }) => {
    await loginPage.login(users.standardUser.username, users.emptyFields.password);

    await expect(loginPage.errorMessage).toBeVisible();
    expect(await loginPage.getErrorMessage()).toBe(users.expectedErrors.emptyPassword);
  });

  test('Empty Fields - Displays required username error when both fields are blank', async ({
    loginPage
  }) => {
    await loginPage.login(users.emptyFields.username, users.emptyFields.password);

    await expect(loginPage.errorMessage).toBeVisible();
    expect(await loginPage.getErrorMessage()).toBe(users.expectedErrors.emptyUsername);
  });

  test('Locked User - Blocks locked_out_user with lock message', async ({ loginPage }) => {
    await loginPage.login(users.lockedOutUser.username, users.lockedOutUser.password);

    await expect(loginPage.errorMessage).toBeVisible();
    expect(await loginPage.getErrorMessage()).toBe(users.expectedErrors.lockedOut);
  });

  test('Problem User - Logs in and exhibits known broken image defect', async ({
    page,
    loginPage,
    inventoryPage
  }) => {
    await loginPage.login(users.problemUser.username, users.problemUser.password);

    await expect(page).toHaveURL(new RegExp(ROUTES.INVENTORY));
    const images = await inventoryPage.getAllProductImages();
    expect(images.length).toBeGreaterThan(0);

    const allBroken = images.every((img) =>
      String(img.src).includes(users.problemUser.expectedBrokenImageToken)
    );
    expect(allBroken).toBe(true);
  });

  test('Performance User - Completes login within acceptable threshold', async ({
    page,
    loginPage,
    inventoryPage
  }) => {
    const startTime = performance.now();
    await loginPage.login(
      users.performanceGlitchUser.username,
      users.performanceGlitchUser.password
    );
    await expect(page).toHaveURL(new RegExp(ROUTES.INVENTORY));
    const elapsedMs = performance.now() - startTime;

    expect(await inventoryPage.isLoaded()).toBe(true);
    expect(elapsedMs).toBeLessThan(users.performanceGlitchUser.maxExpectedLoginMs);
  });

  test('Error Message Validation - Error banner can be dismissed cleanly', async ({
    loginPage
  }) => {
    await loginPage.login(users.emptyFields.username, users.emptyFields.password);
    await expect(loginPage.errorMessage).toBeVisible();

    await loginPage.dismissError();
    await expect(loginPage.errorMessage).toBeHidden();
  });
});
