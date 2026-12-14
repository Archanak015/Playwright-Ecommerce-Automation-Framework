import { FEATURE_FLAGS, ROUTES } from '../config/constants.js';
import { BasePage } from './BasePage.js';

/**
 * Page Object representing the SauceDemo Products Inventory catalog.
 * Includes future-ready Search architecture for extensibility.
 */
export class InventoryPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    // Header & navigation locators
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.burgerMenuButton = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.locator('#logout_sidebar_link');
    this.resetAppStateLink = page.locator('#reset_sidebar_link');

    // Catalog locators
    this.inventoryList = page.locator('[data-test="inventory-list"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.itemDescriptions = page.locator('[data-test="inventory-item-desc"]');
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');
    this.itemImages = page.locator('img.inventory_item_img');

    // Future-ready Search locators (currently absent on SauceDemo)
    this.searchInput = page.locator('[data-test="product-search-input"], input[type="search"]');
    this.searchClearButton = page.locator('[data-test="product-search-clear"]');
  }

  /**
   * Navigates directly to the inventory page.
   */
  async open() {
    await this.navigate(ROUTES.INVENTORY);
  }

  /**
   * Checks whether the inventory page is loaded and displaying products.
   *
   * @returns {Promise<boolean>}
   */
  async isLoaded() {
    return this.helper.isVisible(this.inventoryList);
  }

  /**
   * Returns the total number of product cards rendered in the catalog.
   *
   * @returns {Promise<number>}
   */
  async getProductCount() {
    return this.helper.getCount(this.inventoryItems);
  }

  /**
   * Returns an ordered array of all product names currently displayed.
   *
   * @returns {Promise<string[]>}
   */
  async getAllProductNames() {
    return this.helper.getAllTexts(this.itemNames);
  }

  /**
   * Returns an ordered array of numeric product prices currently displayed.
   *
   * @returns {Promise<number[]>}
   */
  async getAllProductPrices() {
    const rawPrices = await this.helper.getAllTexts(this.itemPrices);
    return rawPrices.map((priceText) => Number(priceText.replace(/[^0-9.]/g, '')));
  }

  /**
   * Returns an ordered array of all product descriptions currently displayed.
   *
   * @returns {Promise<string[]>}
   */
  async getAllProductDescriptions() {
    return this.helper.getAllTexts(this.itemDescriptions);
  }

  /**
   * Returns image `src` and `alt` metadata for all inventory items.
   *
   * @returns {Promise<Array<{ alt: string | null, src: string | null, complete: boolean, naturalWidth: number }>>}
   */
  async getAllProductImages() {
    const count = await this.itemImages.count();
    const results = [];
    for (let index = 0; index < count; index += 1) {
      const img = this.itemImages.nth(index);
      const metadata = await img.evaluate((el) => ({
        alt: el.getAttribute('alt'),
        src: el.getAttribute('src'),
        complete: el.complete,
        naturalWidth: el.naturalWidth
      }));
      results.push(metadata);
    }
    return results;
  }

  /**
   * Returns the scoped container locator for a specific product card by exact name.
   *
   * @param {string} productName
   * @returns {import('@playwright/test').Locator}
   */
  getProductCardByName(productName) {
    return this.filterItemByExactName(this.inventoryItems, productName);
  }

  /**
   * Reads name, description, price, and image source for a single product card.
   *
   * @param {string} productName
   * @returns {Promise<{ name: string, description: string, price: number, priceText: string, imageSrc: string | null }>}
   */
  async getProductDetailsByName(productName) {
    const card = this.getProductCardByName(productName);
    const name = await this.helper.getText(card.locator('[data-test="inventory-item-name"]'));
    const description = await this.helper.getText(
      card.locator('[data-test="inventory-item-desc"]')
    );
    const priceText = await this.helper.getText(card.locator('[data-test="inventory-item-price"]'));
    const imageSrc = await this.helper.getAttribute(card.locator('img.inventory_item_img'), 'src');

    return {
      name,
      description,
      price: Number(priceText.replace(/[^0-9.]/g, '')),
      priceText,
      imageSrc
    };
  }

  /**
   * Applies a sort option from the product sort dropdown (`az`, `za`, `lohi`, `hilo`).
   *
   * @param {string} sortOption
   */
  async sortBy(sortOption) {
    await this.helper.selectOption(this.sortDropdown, sortOption, 'product sort dropdown');
  }

  /**
   * Navigates to a product's detail page by clicking its title.
   *
   * @param {string} productName
   */
  async openProductByName(productName) {
    const card = this.getProductCardByName(productName);
    await this.helper.click(
      card.locator('[data-test="inventory-item-name"]'),
      `product link "${productName}"`
    );
  }

  /**
   * Adds a single product to the shopping cart by exact product name.
   *
   * @param {string} productName
   */
  async addItemToCartByName(productName) {
    const card = this.getProductCardByName(productName);
    await this.helper.click(
      card.locator('button[data-test^="add-to-cart"]'),
      `Add to cart for "${productName}"`
    );
  }

  /**
   * Removes a single product from the shopping cart from the inventory page.
   *
   * @param {string} productName
   */
  async removeItemFromCartByName(productName) {
    const card = this.getProductCardByName(productName);
    await this.helper.click(
      card.locator('button[data-test^="remove"]'),
      `Remove button for "${productName}"`
    );
  }

  /**
   * Adds multiple products sequentially to the shopping cart.
   *
   * @param {string[]} productNames
   */
  async addMultipleItemsToCart(productNames) {
    for (const productName of productNames) {
      await this.addItemToCartByName(productName);
    }
  }

  /**
   * Removes multiple products sequentially from the shopping cart.
   *
   * @param {string[]} productNames
   */
  async removeMultipleItemsFromCart(productNames) {
    for (const productName of productNames) {
      await this.removeItemFromCartByName(productName);
    }
  }

  /**
   * Opens the navigation drawer and logs the current user out.
   */
  async logout() {
    await this.helper.click(this.burgerMenuButton, 'burger menu button');
    await this.helper.click(this.logoutLink, 'logout sidebar link');
  }

  /**
   * Resets application state (cart and session items) via the sidebar menu.
   */
  async resetAppState() {
    await this.helper.click(this.burgerMenuButton, 'burger menu button');
    await this.helper.click(this.resetAppStateLink, 'reset app state link');
  }

  // =========================================================================
  // Future-Ready Search Architecture
  // =========================================================================

  /**
   * Detects whether native search UI is enabled and rendered in the DOM.
   *
   * @returns {Promise<boolean>}
   */
  async isSearchAvailable() {
    if (!FEATURE_FLAGS.PRODUCT_SEARCH_ENABLED) {
      return false;
    }
    return this.helper.isVisible(this.searchInput);
  }

  /**
   * Executes a UI search query when native search is available, or throws a clear
   * capability error explaining how to enable it for future application versions.
   *
   * @param {string} query
   */
  async searchProducts(query) {
    const available = await this.isSearchAvailable();
    if (!available) {
      throw new Error(
        'Native product search is not present on SauceDemo. Set FEATURE_FLAGS.PRODUCT_SEARCH_ENABLED=true when testing a build with search UI.'
      );
    }
    await this.helper.fill(this.searchInput, query, 'product search input');
  }

  /**
   * Clears an active search input when native search UI is available.
   */
  async clearSearch() {
    const available = await this.isSearchAvailable();
    if (!available) {
      return;
    }
    if (await this.helper.isVisible(this.searchClearButton)) {
      await this.helper.click(this.searchClearButton, 'clear search button');
      return;
    }
    await this.helper.fill(this.searchInput, '', 'product search input');
  }

  /**
   * Client-side catalog search helper allowing tests to filter loaded inventory items
   * deterministically while native UI search is unavailable.
   *
   * @param {string} query
   * @returns {Promise<string[]>}
   */
  async findProductsMatchingQuery(query) {
    const normalized = query.trim().toLowerCase();
    const names = await this.getAllProductNames();
    return names.filter((name) => name.toLowerCase().includes(normalized));
  }
}
