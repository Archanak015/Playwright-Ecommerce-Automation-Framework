import { Logger } from './Logger.js';

/**
 * Generic asynchronous retry utility with exponential backoff for transient infrastructure operations.
 */
export class RetryHelper {
  /**
   * Executes an async operation and retries on failure up to `maxRetries` times.
   *
   * @template T
   * @param {() => Promise<T>} operation
   * @param {{ maxRetries?: number, initialDelayMs?: number, operationName?: string }} [options={}]
   * @returns {Promise<T>}
   */
  static async executeWithRetry(operation, options = {}) {
    const maxRetries = options.maxRetries ?? 2;
    const initialDelayMs = options.initialDelayMs ?? 300;
    const operationName = options.operationName || 'async operation';

    let lastError;

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        if (attempt === maxRetries) {
          break;
        }
        const delayMs = initialDelayMs * 2 ** attempt;
        Logger.warn(`Retrying ${operationName} after error`, {
          attempt: attempt + 1,
          maxRetries,
          nextDelayMs: delayMs,
          error: error.message
        });
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }

    throw new Error(
      `${operationName} failed after ${maxRetries + 1} attempts: ${lastError?.message}`
    );
  }
}
