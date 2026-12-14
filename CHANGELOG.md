# Changelog

All notable changes to this project are documented in this file following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-12-14

### Added

- `BasePage` and `BaseAPI` architectural base classes to eliminate duplication across Page Objects and API clients.
- `WaitUtil`, `ElementUtil`, `AssertionHelper`, `EnvironmentHelper`, and `RetryHelper` core utilities.
- Colored console logging and formatted execution summary output in `Logger`.
- Custom Playwright Reporter (`reporters/CustomReporter.js`) writing `reports/custom-summary.json`.
- Playwright test tags (`@smoke`, `@sanity`, `@regression`, `@login`, `@inventory`, `@cart`, `@checkout`, `@api`).
- Separated JSON data files (`negativeData.json`, `apiPayloads.json`, `schemas.json`).
- GitHub enterprise governance (`CODEOWNERS`, issue/PR templates, `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`), Dependabot, and CodeQL security analysis.
- Husky, `lint-staged`, Prettier formatting, and expanded npm scripts (`test:smoke`, `test:regression`, `test:parallel`, `lint:fix`, `format`, `clean`).
- Docker support via `Dockerfile` and `docker-compose.yml`.

## [1.0.0] - 2026-12-14

### Added

- Initial Playwright E-commerce Automation Framework targeting SauceDemo UI and REST API CRUD + Ajv Schema validation.
- 7 Page Object Model classes, 3 reusable fixture layers, HTML & Allure reporting, and GitHub Actions CI workflow.
