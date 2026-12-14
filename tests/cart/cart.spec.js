import { test, expect } from '../../fixtures/test.fixture.js';
import { PAGE_TITLES, ROUTES } from '../../config/constants.js';
import { FileUtil } from '../../utils/FileUtil.js';

const productsData = FileUtil.readJson('test-data/products.json');

test.describe('Shopping Cart Suite', { tag: ['@cart', '@regression'] }, () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    expect(authenticatedPage.url()).toContain(ROUTES.INVENTORY);
  });

  test(
    'Add Single Item - Adds one item and updates cart badge and cart view',
    { tag: ['@smoke', '@sanity'] },
    async ({ inventoryPage, cartPage }) => {
      const productName = productsData.cartSelection.singleItem;

      await inventoryPage.addItemToCartByName(productName);
      expect(await inventoryPage.getCartBadgeCount()).toBe(1);

      await inventoryPage.goToCart();
      await expect(cartPage.pageTitle).toHaveText(PAGE_TITLES.CART);
      expect(await cartPage.getCartItemCount()).toBe(1);
      expect(await cartPage.isItemInCart(productName)).toBe(true);
    }
  );

  test('Add Multiple Items - Adds multiple items and verifies cart count and list', async ({
    inventoryPage,
    cartPage
  }) => {
    const selectedItems = productsData.cartSelection.multipleItems;

    await inventoryPage.addMultipleItemsToCart(selectedItems);
    expect(await inventoryPage.getCartBadgeCount()).toBe(selectedItems.length);

    await inventoryPage.goToCart();
    expect(await cartPage.getCartItemCount()).toBe(selectedItems.length);
    expect(await cartPage.getCartItemNames()).toEqual(selectedItems);
  });

  test('Remove Item - Removes single item from cart and resets badge', async ({
    inventoryPage,
    cartPage
  }) => {
    const productName = productsData.cartSelection.singleItem;

    await inventoryPage.addItemToCartByName(productName);
    expect(await inventoryPage.getCartBadgeCount()).toBe(1);

    await inventoryPage.goToCart();
    await cartPage.removeItemByName(productName);

    expect(await cartPage.getCartItemCount()).toBe(0);
    await expect(cartPage.cartBadge).toBeHidden();
  });

  test('Remove Multiple Items - Removes subset of items and verifies remaining count', async ({
    inventoryPage,
    cartPage
  }) => {
    const allItems = productsData.cartSelection.multipleItems;
    const subsetToRemove = productsData.cartSelection.itemsToRemoveSubset;

    await inventoryPage.addMultipleItemsToCart(allItems);
    await inventoryPage.goToCart();

    await cartPage.removeMultipleItems(subsetToRemove);

    const expectedRemaining = allItems.filter((item) => !subsetToRemove.includes(item));
    expect(await cartPage.getCartItemCount()).toBe(expectedRemaining.length);
    expect(await cartPage.getCartItemNames()).toEqual(expectedRemaining);
    expect(await inventoryPage.getCartBadgeCount()).toBe(expectedRemaining.length);
  });

  test('Cart Badge Count - Accurately increments and decrements on inventory', async ({
    inventoryPage
  }) => {
    const [firstItem, secondItem] = productsData.cartSelection.multipleItems;

    expect(await inventoryPage.getCartBadgeCount()).toBe(0);
    await inventoryPage.addItemToCartByName(firstItem);
    expect(await inventoryPage.getCartBadgeCount()).toBe(1);

    await inventoryPage.addItemToCartByName(secondItem);
    expect(await inventoryPage.getCartBadgeCount()).toBe(2);

    await inventoryPage.removeItemFromCartByName(firstItem);
    expect(await inventoryPage.getCartBadgeCount()).toBe(1);

    await inventoryPage.removeItemFromCartByName(secondItem);
    expect(await inventoryPage.getCartBadgeCount()).toBe(0);
  });

  test('Verify Cart Persistence - Cart items persist across page reload and navigation', async ({
    inventoryPage,
    cartPage,
    browserHelper
  }) => {
    const selectedItems = productsData.cartSelection.multipleItems;

    await inventoryPage.addMultipleItemsToCart(selectedItems);
    await browserHelper.reload();

    expect(await inventoryPage.getCartBadgeCount()).toBe(selectedItems.length);

    await inventoryPage.goToCart();
    await browserHelper.reload();

    expect(await cartPage.getCartItemNames()).toEqual(selectedItems);

    await cartPage.continueShopping();
    expect(await inventoryPage.getCartBadgeCount()).toBe(selectedItems.length);
  });

  test('Verify Cart Total - Calculated cart total matches catalog prices sum', async ({
    inventoryPage,
    cartPage
  }) => {
    const selectedItems = productsData.cartSelection.multipleItems;
    const expectedTotal = Number(
      productsData.catalog
        .filter((item) => selectedItems.includes(item.name))
        .reduce((sum, item) => sum + item.price, 0)
        .toFixed(2)
    );

    await inventoryPage.addMultipleItemsToCart(selectedItems);
    await inventoryPage.goToCart();

    const actualTotal = await cartPage.getCartTotal();
    expect(actualTotal).toBe(expectedTotal);
  });
});
