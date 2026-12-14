import { PATHS } from '../config/constants.js';
import { FileUtil } from './FileUtil.js';

const LOG_LEVELS = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3
};

const ANSI_COLORS = {
  reset: '\x1b[0m',
  debug: '\x1b[36m',
  info: '\x1b[32m',
  warn: '\x1b[33m',
  error: '\x1b[31m',
  bold: '\x1b[1m'
};

/**
 * Structured enterprise logger supporting colored console output, configurable log levels,
 * persistent execution/failure log files, and formatted run summaries.
 */
export class Logger {
  static get activeLevel() {
    const configured = (process.env.LOG_LEVEL || 'info').toLowerCase();
    return LOG_LEVELS[configured] ?? LOG_LEVELS.info;
  }

  /**
   * Formats a plain-text log entry with ISO timestamp, severity level, and optional metadata.
   *
   * @param {'DEBUG'|'INFO'|'WARN'|'ERROR'} level
   * @param {string} message
   * @param {Record<string, any>} [meta]
   * @returns {string}
   */
  static formatMessage(level, message, meta) {
    const timestamp = new Date().toISOString();
    const metaSuffix = meta && Object.keys(meta).length > 0 ? ` | ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] [${level}] ${message}${metaSuffix}`;
  }

  /**
   * Formats a colored console line when ANSI colors are enabled.
   *
   * @param {'debug'|'info'|'warn'|'error'} levelKey
   * @param {string} plainMessage
   * @returns {string}
   */
  static colorize(levelKey, plainMessage) {
    if (process.env.NO_COLOR) {
      return plainMessage;
    }
    const color = ANSI_COLORS[levelKey] || ANSI_COLORS.reset;
    return `${color}${plainMessage}${ANSI_COLORS.reset}`;
  }

  /**
   * Writes a formatted message to stdout/stderr and appends plain text to log files.
   *
   * @param {'debug'|'info'|'warn'|'error'} levelKey
   * @param {string} message
   * @param {Record<string, any>} [meta]
   */
  static write(levelKey, message, meta) {
    if (LOG_LEVELS[levelKey] < this.activeLevel) {
      return;
    }

    const formatted = this.formatMessage(levelKey.toUpperCase(), message, meta);
    const colored = this.colorize(levelKey, formatted);

    if (levelKey === 'error') {
      console.error(colored);
      FileUtil.appendText(PATHS.FAILURE_LOG, `${formatted}\n`);
    } else if (levelKey === 'warn') {
      console.warn(colored);
    } else {
      console.log(colored);
    }

    FileUtil.appendText(PATHS.EXECUTION_LOG, `${formatted}\n`);
  }

  /**
   * Prints and persists an executive execution summary block at the end of a test run.
   *
   * @param {{
   *   environment: string,
   *   browsers: string[],
   *   total: number,
   *   passed: number,
   *   failed: number,
   *   skipped: number,
   *   durationFormatted: string,
   *   status: string
   * }} summary
   */
  static logSummary(summary) {
    const divider = '='.repeat(60);
    const lines = [
      divider,
      'PLAYWRIGHT EXECUTION SUMMARY',
      divider,
      `Environment : ${summary.environment}`,
      `Projects    : ${summary.browsers.join(', ') || 'default'}`,
      `Status      : ${summary.status}`,
      `Total Tests : ${summary.total}`,
      `Passed      : ${summary.passed}`,
      `Failed      : ${summary.failed}`,
      `Skipped     : ${summary.skipped}`,
      `Duration    : ${summary.durationFormatted}`,
      divider
    ];

    const block = lines.join('\n');
    const colorKey = summary.failed > 0 ? 'error' : 'info';
    console.log(this.colorize(colorKey, `\n${block}\n`));
    FileUtil.appendText(PATHS.EXECUTION_LOG, `${block}\n`);
  }

  static debug(message, meta = {}) {
    this.write('debug', message, meta);
  }

  static info(message, meta = {}) {
    this.write('info', message, meta);
  }

  static warn(message, meta = {}) {
    this.write('warn', message, meta);
  }

  static error(message, meta = {}) {
    this.write('error', message, meta);
  }
}
