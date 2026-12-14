import path from 'path';
import { PATHS } from '../config/constants.js';
import { DateUtil } from '../utils/DateUtil.js';
import { EnvironmentHelper } from '../utils/EnvironmentHelper.js';
import { FileUtil } from '../utils/FileUtil.js';
import { Logger } from '../utils/Logger.js';

/**
 * Custom Playwright Reporter generating executive summary metrics,
 * per-browser breakdown, and structured JSON summary output (`reports/custom-summary.json`).
 */
export default class CustomReporter {
  constructor() {
    this.startTime = 0;
    this.totalTests = 0;
    this.passed = 0;
    this.failed = 0;
    this.skipped = 0;
    this.projects = new Set();
    this.testOutcomes = new Map();
  }

  /**
   * @param {import('@playwright/test/reporter').FullConfig} config
   * @param {import('@playwright/test/reporter').Suite} suite
   */
  onBegin(config, suite) {
    this.startTime = performance.now();
    this.totalTests = suite.allTests().length;
    for (const project of config.projects) {
      if (project.name) {
        this.projects.add(project.name);
      }
    }
  }

  /**
   * Records final test outcome by unique test ID (handles retries accurately).
   *
   * @param {import('@playwright/test/reporter').TestCase} test
   * @param {import('@playwright/test/reporter').TestResult} result
   */
  onTestEnd(test, result) {
    const projectName = test.parent?.project()?.name;
    if (projectName) {
      this.projects.add(projectName);
    }

    this.testOutcomes.set(test.id, {
      title: test.title,
      project: projectName || 'default',
      status: result.status,
      durationMs: result.duration,
      tags: test.tags || []
    });
  }

  /**
   * Aggregates counts across executed tests and writes console + JSON summaries.
   *
   * @param {import('@playwright/test/reporter').FullResult} result
   */
  onEnd(result) {
    const durationMs = performance.now() - this.startTime;
    const executed = Array.from(this.testOutcomes.values());

    this.passed = executed.filter((item) => item.status === 'passed').length;
    this.skipped = executed.filter((item) => item.status === 'skipped').length;
    this.failed = executed.filter(
      (item) => item.status !== 'passed' && item.status !== 'skipped'
    ).length;

    const summary = {
      timestamp: DateUtil.getIsoTimestamp(),
      environment: EnvironmentHelper.getEnvironmentName(),
      browsers: Array.from(this.projects),
      status: result.status.toUpperCase(),
      total: executed.length || this.totalTests,
      passed: this.passed,
      failed: this.failed,
      skipped: this.skipped,
      durationMs: Math.round(durationMs),
      durationFormatted: DateUtil.formatDuration(durationMs),
      tests: executed
    };

    Logger.logSummary(summary);
    FileUtil.writeJson(path.join(PATHS.REPORTS_DIR, 'custom-summary.json'), summary);
  }
}
