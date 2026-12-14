import { BaseAPI } from './BaseAPI.js';

/**
 * Domain REST API client extending `BaseAPI` with convenient HTTP verb helpers.
 */
export class APIHelper extends BaseAPI {
  /**
   * @param {import('@playwright/test').APIRequestContext} request
   */
  constructor(request) {
    super(request);
  }

  async get(endpoint, options = {}) {
    return this.sendRequest('GET', endpoint, options);
  }

  async post(endpoint, data, options = {}) {
    return this.sendRequest('POST', endpoint, { ...options, data });
  }

  async put(endpoint, data, options = {}) {
    return this.sendRequest('PUT', endpoint, { ...options, data });
  }

  async delete(endpoint, options = {}) {
    return this.sendRequest('DELETE', endpoint, options);
  }
}
