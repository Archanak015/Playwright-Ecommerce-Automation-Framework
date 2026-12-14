import { test, expect } from '../../fixtures/test.fixture.js';
import { PAGE_TITLES, ROUTES, SORT_OPTIONS } from '../../config/constants.js';
import { FileUtil } from '../../utils/FileUtil.js';

const productsData = FileUtil.readJson('test-data/products.json');

test.describe('Inventory & Product Catalog Suite', { tag: ['@inventory', '@regression'] }, () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    // `authenticatedPage` ensures a valid session landed on Inventory
    expect(authenticatedPage.url()).toContain(ROUTES.INVENTORY);
  });

  test(
    'Verify Inventory - Displays Products page and expected product count',
    { tag: ['@smoke', '@sanity'] },
    async ({ inventoryPage }) => {
      await expect(inventoryPage.pageTitle).toHaveText(PAGE_TITLES.INVENTORY);
      expect(await inventoryPage.isLoaded()).toBe(true);
      expect(await inventoryPage.getProductCount()).toBe(productsData.expectedTotalCount);
    }
  );

  test('Verify Product Name, Price, and Description match catalog data', async ({
    inventoryPage
  }) => {
    const actualNames = await inventoryPage.getAllProductNames();
    const actualPrices = await inventoryPage.getAllProductPrices();
    const actualDescriptions = await inventoryPage.getAllProductDescriptions();

    const expectedNames = productsData.catalog.map((item) => item.name);
    const expectedPrices = productsData.catalog.map((item) => item.price);
    const expectedDescriptions = productsData.catalog.map((item) => item.description);

    expect(actualNames).toEqual(expectedNames);
    expect(actualPrices).toEqual(expectedPrices);
    expect(actualDescriptions).toEqual(expectedDescriptions);
  });

  test('Verify Product Image - All catalog product images load cleanly', async ({
    inventoryPage
  }) => {
    const images = await inventoryPage.getAllProductImages();
    expect(images).toHaveLength(productsData.expectedTotalCount);

    for (const img of images) {
      expect(img.src).toBeTruthy();
      expect(img.complete).toBe(true);
      expect(img.naturalWidth).toBeGreaterThan(0);
    }
  });

  test('Verify Product Details - Detail page displays accurate metadata and image', async ({
    page,
    inventoryPage,
    productPage
  }) => {
    const target = productsData.featuredProduct;
    await inventoryPage.openProductByName(target.name);

    await expect(page).toHaveURL(new RegExp(ROUTES.PRODUCT_DETAILS));
    expect(await productPage.isLoaded()).toBe(true);
    expect(await productPage.getProductName()).toBe(target.name);
    expect(await productPage.getProductPrice()).toBe(target.price);
    expect(await productPage.getProductDescription()).toBe(target.description);
    expect(await productPage.isImageLoaded()).toBe(true);
    expect(await productPage.getProductImageSrc()).toContain(target.imageToken);

    await productPage.addToCart();
    expect(await productPage.getCartBadgeCount()).toBe(1);

    await productPage.backToProducts();
    await expect(page).toHaveURL(new RegExp(ROUTES.INVENTORY));
  });

  test('Sort A-Z - Sorts products alphabetically ascending', async ({ inventoryPage }) => {
    await inventoryPage.sortBy(SORT_OPTIONS.NAME_ASC);

    const displayedNames = await inventoryPage.getAllProductNames();
    const expectedSorted = [...displayedNames].sort((a, b) => a.localeCompare(b));
    expect(displayedNames).toEqual(expectedSorted);
  });

  test('Sort Z-A - Sorts products alphabetically descending', async ({ inventoryPage }) => {
    await inventoryPage.sortBy(SORT_OPTIONS.NAME_DESC);

    const displayedNames = await inventoryPage.getAllProductNames();
    const expectedSorted = [...displayedNames].sort((a, b) => b.localeCompare(a));
    expect(displayedNames).toEqual(expectedSorted);
  });

  test('Sort Low to High - Sorts products by price ascending', async ({ inventoryPage }) => {
    await inventoryPage.sortBy(SORT_OPTIONS.PRICE_ASC);

    const displayedPrices = await inventoryPage.getAllProductPrices();
    const expectedSorted = [...displayedPrices].sort((a, b) => a - b);
    expect(displayedPrices).toEqual(expectedSorted);
  });

  test('Sort High to Low - Sorts products by price descending', async ({ inventoryPage }) => {
    await inventoryPage.sortBy(SORT_OPTIONS.PRICE_DESC);

    const displayedPrices = await inventoryPage.getAllProductPrices();
    const expectedSorted = [...displayedPrices].sort((a, b) => b - a);
    expect(displayedPrices).toEqual(expectedSorted);
  });
});
