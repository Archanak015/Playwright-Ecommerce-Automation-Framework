import { test, expect } from '../../fixtures/test.fixture.js';
import { FEATURE_FLAGS } from '../../config/constants.js';
import { FileUtil } from '../../utils/FileUtil.js';

const productsData = FileUtil.readJson('test-data/products.json');

test.describe('Product Search Architecture Suite', { tag: ['@inventory', '@regression'] }, () => {
  test('Verify native search availability matches feature flag configuration', async ({
    authenticatedPage,
    inventoryPage
  }) => {
    expect(authenticatedPage).toBeTruthy();
    const available = await inventoryPage.isSearchAvailable();
    expect(available).toBe(FEATURE_FLAGS.PRODUCT_SEARCH_ENABLED);

    await expect(inventoryPage.searchProducts(productsData.searchQueries.matching)).rejects.toThrow(
      /Native product search is not present/
    );
  });

  test('Future-ready catalog filter matches expected products by keyword', async ({
    authenticatedPage,
    inventoryPage
  }) => {
    expect(authenticatedPage).toBeTruthy();
    const matches = await inventoryPage.findProductsMatchingQuery(
      productsData.searchQueries.matching
    );
    expect(matches).toEqual(productsData.searchQueries.expectedMatches);

    const noMatches = await inventoryPage.findProductsMatchingQuery(
      productsData.searchQueries.nonMatching
    );
    expect(noMatches).toEqual([]);
  });
});
