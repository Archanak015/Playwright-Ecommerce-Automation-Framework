import { test, expect } from '../../fixtures/test.fixture.js';
import { PAGE_TITLES, ROUTES, TAX_RATE } from '../../config/constants.js';
import { FileUtil } from '../../utils/FileUtil.js';
import { RandomData } from '../../utils/RandomData.js';

const checkoutData = FileUtil.readJson('test-data/checkout.json');
const productsData = FileUtil.readJson('test-data/products.json');

test.describe('Checkout Workflow Suite', { tag: ['@checkout', '@regression'] }, () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    expect(authenticatedPage.url()).toContain(ROUTES.INVENTORY);
  });

  test(
    'Successful Checkout - Completes E2E purchase and verifies confirmation',
    { tag: ['@smoke', '@sanity'] },
    async ({
      page,
      inventoryPage,
      cartPage,
      checkoutPage,
      checkoutOverviewPage,
      checkoutCompletePage
    }) => {
      const itemsToBuy = checkoutData.checkoutProducts;
      const expectedSubtotal = Number(
        productsData.catalog
          .filter((item) => itemsToBuy.includes(item.name))
          .reduce((sum, item) => sum + item.price, 0)
          .toFixed(2)
      );
      const expectedTax = Number((expectedSubtotal * TAX_RATE).toFixed(2));
      const expectedGrandTotal = Number((expectedSubtotal + expectedTax).toFixed(2));

      await inventoryPage.addMultipleItemsToCart(itemsToBuy);
      await inventoryPage.goToCart();
      await cartPage.proceedToCheckout();

      await expect(page).toHaveURL(new RegExp(ROUTES.CHECKOUT_STEP_ONE));
      const customer = RandomData.generateCheckoutCustomer();
      await checkoutPage.submitInformation(customer);

      await expect(page).toHaveURL(new RegExp(ROUTES.CHECKOUT_STEP_TWO));
      expect(await checkoutOverviewPage.getPageTitle()).toBe(PAGE_TITLES.CHECKOUT_OVERVIEW);
      expect(await checkoutOverviewPage.getItemNames()).toEqual(itemsToBuy);
      expect(await checkoutOverviewPage.getSubtotalAmount()).toBe(expectedSubtotal);
      expect(await checkoutOverviewPage.getTaxAmount()).toBe(expectedTax);
      expect(await checkoutOverviewPage.getTotalAmount()).toBe(expectedGrandTotal);
      expect(await checkoutOverviewPage.getPaymentInformation()).toContain(
        checkoutData.confirmation.paymentInfoPrefix
      );
      expect(await checkoutOverviewPage.getShippingInformation()).toBe(
        checkoutData.confirmation.shippingInfo
      );

      await checkoutOverviewPage.finishCheckout();

      await expect(page).toHaveURL(new RegExp(ROUTES.CHECKOUT_COMPLETE));
      expect(await checkoutCompletePage.getPageTitle()).toBe(PAGE_TITLES.CHECKOUT_COMPLETE);
      expect(await checkoutCompletePage.getCompleteHeader()).toBe(checkoutData.confirmation.header);
      expect(await checkoutCompletePage.getCompleteMessage()).toBe(
        checkoutData.confirmation.message
      );
      expect(await checkoutCompletePage.isConfirmationImageVisible()).toBe(true);

      await checkoutCompletePage.backToProducts();
      await expect(page).toHaveURL(new RegExp(ROUTES.INVENTORY));
      expect(await inventoryPage.getCartBadgeCount()).toBe(0);
    }
  );

  test('Empty Cart - Verifies zero items and zero total when proceeding from empty cart', async ({
    page,
    inventoryPage,
    cartPage,
    checkoutPage,
    checkoutOverviewPage
  }) => {
    await inventoryPage.goToCart();
    expect(await cartPage.getCartItemCount()).toBe(0);
    expect(await cartPage.getCartTotal()).toBe(0);

    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(new RegExp(ROUTES.CHECKOUT_STEP_ONE));

    await checkoutPage.submitInformation(checkoutData.validCustomer);
    await expect(page).toHaveURL(new RegExp(ROUTES.CHECKOUT_STEP_TWO));
    expect(await checkoutOverviewPage.getItemCount()).toBe(0);
    expect(await checkoutOverviewPage.getSubtotalAmount()).toBe(0);
    expect(await checkoutOverviewPage.getTotalAmount()).toBe(0);
  });

  test('Missing First Name - Shows validation error on Checkout Step One', async ({
    inventoryPage,
    cartPage,
    checkoutPage
  }) => {
    await inventoryPage.addItemToCartByName(productsData.cartSelection.singleItem);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.submitInformation(checkoutData.invalidCustomers.missingFirstName);
    await expect(checkoutPage.errorMessage).toBeVisible();
    expect(await checkoutPage.getErrorMessage()).toBe(
      checkoutData.expectedErrors.firstNameRequired
    );
  });

  test('Missing Last Name - Shows validation error on Checkout Step One', async ({
    inventoryPage,
    cartPage,
    checkoutPage
  }) => {
    await inventoryPage.addItemToCartByName(productsData.cartSelection.singleItem);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.submitInformation(checkoutData.invalidCustomers.missingLastName);
    await expect(checkoutPage.errorMessage).toBeVisible();
    expect(await checkoutPage.getErrorMessage()).toBe(checkoutData.expectedErrors.lastNameRequired);
  });

  test('Missing Postal Code - Shows validation error on Checkout Step One', async ({
    inventoryPage,
    cartPage,
    checkoutPage
  }) => {
    await inventoryPage.addItemToCartByName(productsData.cartSelection.singleItem);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.submitInformation(checkoutData.invalidCustomers.missingPostalCode);
    await expect(checkoutPage.errorMessage).toBeVisible();
    expect(await checkoutPage.getErrorMessage()).toBe(
      checkoutData.expectedErrors.postalCodeRequired
    );
  });

  test('Invalid Inputs - Blocks progression when all fields are empty', async ({
    page,
    inventoryPage,
    cartPage,
    checkoutPage
  }) => {
    await inventoryPage.addItemToCartByName(productsData.cartSelection.singleItem);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.submitInformation(checkoutData.invalidCustomers.allEmpty);
    await expect(page).toHaveURL(new RegExp(ROUTES.CHECKOUT_STEP_ONE));
    await expect(checkoutPage.errorMessage).toBeVisible();
    expect(await checkoutPage.getErrorMessage()).toBe(
      checkoutData.expectedErrors.firstNameRequired
    );
  });

  test('Cancel Checkout - Returns to Cart from Step One and Inventory from Step Two', async ({
    page,
    inventoryPage,
    cartPage,
    checkoutPage,
    checkoutOverviewPage
  }) => {
    await inventoryPage.addItemToCartByName(productsData.cartSelection.singleItem);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    // Cancel from Checkout Step One -> Cart
    await checkoutPage.clickCancel();
    await expect(page).toHaveURL(new RegExp(ROUTES.CART));
    expect(await cartPage.getCartItemCount()).toBe(1);

    // Proceed to Step Two, then cancel -> Inventory
    await cartPage.proceedToCheckout();
    await checkoutPage.submitInformation(checkoutData.validCustomer);
    await expect(page).toHaveURL(new RegExp(ROUTES.CHECKOUT_STEP_TWO));

    await checkoutOverviewPage.cancelCheckout();
    await expect(page).toHaveURL(new RegExp(ROUTES.INVENTORY));
    expect(await inventoryPage.getCartBadgeCount()).toBe(1);
  });
});
