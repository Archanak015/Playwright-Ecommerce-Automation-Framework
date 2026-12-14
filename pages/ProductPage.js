import { BasePage } from './BasePage.js';

/**
 * Page Object representing the SauceDemo Product Details view (`/inventory-item.html`).
 */
export class ProductPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);

    this.productName = page.locator('[data-test="inventory-item-name"]');
    this.productDescription = page.locator('[data-test="inventory-item-desc"]');
    this.productPrice = page.locator('[data-test="inventory-item-price"]');
    this.productImage = page.locator('img.inventory_details_img');
    this.addToCartButton = page.locator('[data-test="add-to-cart"]');
    this.removeButton = page.locator('[data-test="remove"]');
    this.backToProductsButton = page.locator('[data-test="back-to-products"]');
  }

  /**
   * Verifies that the product details page has rendered.
   *
   * @returns {Promise<boolean>}
   */
  async isLoaded() {
    return this.helper.isVisible(this.productName);
  }

  /**
   * Returns the displayed product name.
   *
   * @returns {Promise<string>}
   */
  async getProductName() {
    return this.helper.getText(this.productName);
  }

  /**
   * Returns the displayed product description.
   *
   * @returns {Promise<string>}
   */
  async getProductDescription() {
    return this.helper.getText(this.productDescription);
  }

  /**
   * Returns the numeric product price.
   *
   * @returns {Promise<number>}
   */
  async getProductPrice() {
    const raw = await this.helper.getText(this.productPrice);
    return Number(raw.replace(/[^0-9.]/g, ''));
  }

  /**
   * Returns the `src` attribute of the product detail image.
   *
   * @returns {Promise<string | null>}
   */
  async getProductImageSrc() {
    return this.helper.getAttribute(this.productImage, 'src');
  }

  /**
   * Checks that the product image has loaded completely with a non-zero natural width.
   *
   * @returns {Promise<boolean>}
   */
  async isImageLoaded() {
    await this.productImage.waitFor({ state: 'visible' });
    return this.productImage.evaluate((img) => img.complete && img.naturalWidth > 0);
  }

  /**
   * Adds the viewed product to the cart.
   */
  async addToCart() {
    await this.helper.click(this.addToCartButton, 'Add to cart button');
  }

  /**
   * Removes the viewed product from the cart.
   */
  async removeFromCart() {
    await this.helper.click(this.removeButton, 'Remove button');
  }

  /**
   * Navigates back to the Inventory catalog.
   */
  async backToProducts() {
    await this.helper.click(this.backToProductsButton, 'Back to products button');
  }
}
