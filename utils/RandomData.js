import { faker } from '@faker-js/faker';

/**
 * Dynamic test data generator backed by Faker.js.
 * Prevents static coupling for fields like customer checkout forms and API payloads.
 */
export class RandomData {
  /**
   * Generates a valid customer checkout profile.
   *
   * @returns {{ firstName: string, lastName: string, postalCode: string }}
   */
  static generateCheckoutCustomer() {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      postalCode: faker.location.zipCode('#####')
    };
  }

  /**
   * Generates a random credential pair for negative authentication scenarios.
   *
   * @returns {{ username: string, password: string }}
   */
  static generateInvalidCredentials() {
    return {
      username: `invalid_${faker.internet.username().toLowerCase()}`,
      password: faker.internet.password({ length: 12 })
    };
  }

  /**
   * Generates a random payload suitable for REST API POST/PUT requests.
   *
   * @param {number} [userId=1]
   * @returns {{ title: string, body: string, userId: number }}
   */
  static generateApiPostPayload(userId = 1) {
    return {
      title: faker.commerce.productName(),
      body: faker.commerce.productDescription(),
      userId
    };
  }

  /**
   * Generates a unique alphanumeric identifier with an optional prefix.
   *
   * @param {string} [prefix='qa']
   * @returns {string}
   */
  static generateUniqueId(prefix = 'qa') {
    return `${prefix}_${faker.string.alphanumeric(8).toLowerCase()}`;
  }
}
