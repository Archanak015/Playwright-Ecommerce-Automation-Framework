import Ajv from 'ajv';
import { Logger } from './Logger.js';
import { RetryHelper } from './RetryHelper.js';

/**
 * Base REST API client built on Playwright's `APIRequestContext`.
 * Provides request construction, latency measurement, optional retries, and JSON Schema validation.
 */
export class BaseAPI {
  /**
   * @param {import('@playwright/test').APIRequestContext} request
   * @param {Record<string, string>} [defaultHeaders={}]
   */
  constructor(request, defaultHeaders = {}) {
    this.request = request;
    this.defaultHeaders = {
      'Content-Type': 'application/json; charset=UTF-8',
      Accept: 'application/json',
      ...defaultHeaders
    };
    this.ajv = new Ajv({ allErrors: true, strict: false });
  }

  /**
   * Executes an HTTP request and returns normalized status, headers, parsed body, and latency.
   *
   * @param {'GET'|'POST'|'PUT'|'PATCH'|'DELETE'} method
   * @param {string} endpoint
   * @param {{
   *   data?: any,
   *   headers?: Record<string, string>,
   *   params?: Record<string, string|number>,
   *   retries?: number
   * }} [options={}]
   * @returns {Promise<{
   *   status: number,
   *   headers: Record<string, string>,
   *   body: any,
   *   responseTimeMs: number,
   *   rawResponse: import('@playwright/test').APIResponse
   * }>}
   */
  async sendRequest(method, endpoint, options = {}) {
    const retries = options.retries ?? 0;

    return RetryHelper.executeWithRetry(
      async () => {
        const startTime = performance.now();
        const requestOptions = {
          headers: {
            ...this.defaultHeaders,
            ...options.headers
          }
        };

        if (options.data !== undefined) {
          requestOptions.data = options.data;
        }
        if (options.params !== undefined) {
          requestOptions.params = options.params;
        }

        Logger.debug(`API ${method} ${endpoint}`, { params: options.params });
        const response = await this.request.fetch(endpoint, {
          method,
          ...requestOptions
        });
        const responseTimeMs = Math.round(performance.now() - startTime);

        const rawText = await response.text();
        let body = null;
        if (rawText) {
          try {
            body = JSON.parse(rawText);
          } catch {
            body = rawText;
          }
        }

        Logger.info(`API ${method} ${endpoint} -> ${response.status()} (${responseTimeMs}ms)`);

        return {
          status: response.status(),
          headers: response.headers(),
          body,
          responseTimeMs,
          rawResponse: response
        };
      },
      { maxRetries: retries, operationName: `${method} ${endpoint}` }
    );
  }

  /**
   * Validates a JSON response payload against a JSON Schema definition using Ajv.
   *
   * @param {object} schema
   * @param {any} payload
   * @returns {{ valid: boolean, errors: string[] }}
   */
  validateSchema(schema, payload) {
    const validate = this.ajv.compile(schema);
    const valid = validate(payload);
    const errors = (validate.errors || []).map(
      (err) => `${err.instancePath || '/'} ${err.message}`
    );
    return { valid: Boolean(valid), errors };
  }
}
