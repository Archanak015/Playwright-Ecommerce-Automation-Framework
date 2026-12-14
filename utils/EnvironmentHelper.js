import { getEnvironmentConfig } from '../config/environments.js';

/**
 * Facade over environment configuration and runtime flags (`dev`, `qa`, `prod`, CI).
 */
export class EnvironmentHelper {
  /**
   * Returns the normalized active environment configuration object.
   *
   * @returns {{ name: string, baseUrl: string, apiBaseUrl: string, retries: number, timeout: number }}
   */
  static getConfig() {
    return getEnvironmentConfig();
  }

  /**
   * Returns the active environment name (`dev` | `qa` | `prod`).
   *
   * @returns {string}
   */
  static getEnvironmentName() {
    return this.getConfig().name;
  }

  /**
   * Returns the configured UI base URL.
   *
   * @returns {string}
   */
  static getBaseUrl() {
    return this.getConfig().baseUrl;
  }

  /**
   * Returns the configured REST API base URL.
   *
   * @returns {string}
   */
  static getApiBaseUrl() {
    return this.getConfig().apiBaseUrl;
  }

  /**
   * Indicates whether execution is running inside a CI pipeline.
   *
   * @returns {boolean}
   */
  static isCI() {
    return Boolean(process.env.CI);
  }

  /**
   * Indicates whether browsers should run in headless mode.
   *
   * @returns {boolean}
   */
  static isHeadless() {
    return process.env.HEADLESS !== 'false';
  }

  /**
   * Returns the configured optional Chromium channel (e.g., `chrome`, `msedge`).
   *
   * @returns {string | undefined}
   */
  static getChromiumChannel() {
    return process.env.CHROMIUM_CHANNEL || undefined;
  }
}
