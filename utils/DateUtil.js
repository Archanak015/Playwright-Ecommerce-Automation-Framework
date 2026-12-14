/**
 * Date and time formatting helpers for test logging, artifact naming, and assertions.
 */
export class DateUtil {
  /**
   * Returns current UTC timestamp in ISO-8601 format.
   *
   * @returns {string}
   */
  static getIsoTimestamp() {
    return new Date().toISOString();
  }

  /**
   * Returns a filesystem-safe timestamp string (e.g., 2026-12-14_21-30-05-123).
   *
   * @param {Date} [date=new Date()]
   * @returns {string}
   */
  static getFileTimestamp(date = new Date()) {
    return date
      .toISOString()
      .replace(/T/, '_')
      .replace(/:/g, '-')
      .replace(/\./g, '-')
      .replace(/Z$/, '');
  }

  /**
   * Formats a duration in milliseconds into a human-readable string.
   *
   * @param {number} durationMs
   * @returns {string}
   */
  static formatDuration(durationMs) {
    if (durationMs < 1000) {
      return `${Math.round(durationMs)}ms`;
    }
    return `${(durationMs / 1000).toFixed(2)}s`;
  }

  /**
   * Returns a YYYY-MM-DD formatted date string offset by `daysOffset`.
   *
   * @param {number} [daysOffset=0]
   * @returns {string}
   */
  static getDateOffset(daysOffset = 0) {
    const target = new Date();
    target.setDate(target.getDate() + daysOffset);
    return target.toISOString().split('T')[0];
  }
}
