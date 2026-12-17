<div align="center">

# Playwright E-commerce Automation Framework

**Enterprise-Grade End-to-End UI & REST API Test Automation Framework**

[![Playwright](https://img.shields.io/badge/Playwright-Test%20Automation-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%20Modules-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Allure Report](https://img.shields.io/badge/Allure-Reporting-FF6F00)](https://allurereport.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)](./Dockerfile)
[![ESLint](https://img.shields.io/badge/ESLint-Zero%20Warnings-4B32C3?logo=eslint&logoColor=white)](./eslint.config.js)
[![Prettier](https://img.shields.io/badge/Code%20Style-Prettier-F7B93E?logo=prettier&logoColor=black)](./.prettierrc)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

_Built for high-reliability storefront UI verification, REST API contract & schema testing, cross-browser execution, and CI/CD quality gates targeting [SauceDemo](https://www.saucedemo.com/)._

</div>

---

## Project Overview

This framework models production QA engineering architecture used across large-scale product engineering organizations. It combines **Page Object Model (POM)** inheritance (`BasePage`), resilient Playwright Locator abstractions (`ElementUtil`, `WaitUtil`, `BrowserHelper`), **REST API contract + Ajv JSON Schema validation** (`BaseAPI`, `APIHelper`), a **Custom Playwright Reporter**, **Allure + HTML reporting**, **Docker containerization**, **Husky pre-commit quality gates**, and **GitHub Actions CI/CD + CodeQL + Dependabot**.

---

## Framework Features

- **Layered POM Architecture**: `BasePage` centralizes shared header navigation, cart badge tracking, and exact item-card filtering inherited by all 7 domain Page Objects.
- **Layered API Engine**: `BaseAPI` + `APIHelper` encapsulate `APIRequestContext`, exponential-backoff retries (`RetryHelper`), latency SLAs, and Ajv JSON Schema validation.
- **Custom Playwright Reporter**: Generates console executive summaries and structured `reports/custom-summary.json` metrics (environment, browsers, passed/failed/skipped counts, duration).
- **Colored Enterprise Logger**: Supports `DEBUG`, `INFO`, `WARN`, `ERROR` levels, ANSI-colored console output, persistent `reports/execution.log` & `reports/failures.log`, and formatted run summaries.
- **Tag-Driven Execution**: `@smoke`, `@sanity`, `@regression`, `@login`, `@inventory`, `@cart`, `@checkout`, and `@api` tags allow targeted CI pipelines.
- **Separated JSON Data Management**: Clean separation across `users.json`, `products.json`, `checkout.json`, `negativeData.json`, `apiPayloads.json`, and `schemas.json`, complemented by `Faker.js` via `RandomData`.
- **Failure Diagnostics**: Automatic full-page screenshots (`screenshots/`), Playwright traces (`traces/`), video recordings (`videos/`), and HTML/Allure attachments on test failure.
- **DevSecOps & Governance**: GitHub Actions E2E CI, CodeQL security scanning, Dependabot weekly updates, Husky + `lint-staged` + Prettier + ESLint pre-commit hooks, Issue/PR templates, and `CODEOWNERS`.

---

## Architecture Diagram

```mermaid
flowchart TB
    CI["GitHub Actions / Docker / Local CLI"] --> Config["Config & Setup (.env, environments.js, constants.js, globalSetup.js)"]
    Config --> Runner["Playwright Test Runner (Chromium | Firefox | WebKit | API)"]
    Runner --> Fixtures["Fixtures (browser.fixture -> login.fixture -> test.fixture)"]
    Fixtures --> Specs["Tagged Test Suites (@smoke, @sanity, @regression, @api)"]
    Specs --> POM["Page Objects (BasePage -> Login, Inventory, Product, Cart, Checkout*)"]
    Specs --> API["API Client (BaseAPI -> APIHelper + Ajv)"]
    POM --> Utils["Utilities (BrowserHelper, ElementUtil, WaitUtil, AssertionHelper, RetryHelper)"]
    Specs --> Data["JSON Test Data (users, products, checkout, negativeData, apiPayloads, schemas) + Faker"]
    Runner --> Reporters["Reporters (CustomReporter, HTML, Allure, JSON, Logger, ScreenshotUtil)"]
```

---

## Execution Flow Diagram

```mermaid
sequenceDiagram
    participant CLI as npm / CI / Docker
    participant Setup as GlobalSetup & EnvHelper
    participant Fix as Playwright Fixtures
    participant Page as PageObject / APIHelper
    participant Target as SauceDemo / REST API
    participant Report as CustomReporter / HTML / Allure

    CLI->>Setup: Load .env & validate TEST_ENV (dev/qa/prod)
    Setup->>Fix: Initialize directories & execution logs
    Fix->>Page: Inject authenticated session & Page Objects / API client
    Page->>Target: Execute locator interactions or HTTP requests
    Target-->>Page: DOM state / JSON response
    Page->>Report: Assert expectations, capture failure artifacts if failed
    Report-->>CLI: Emit Custom summary, HTML report, Allure results & logs
```

---

## Folder Tree

```text
playwright-ecommerce-automation-framework/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml
│   │   └── feature_request.yml
│   ├── workflows/
│   │   ├── codeql.yml               # Automated CodeQL JS security analysis
│   │   └── playwright.yml           # Cross-browser E2E & API CI workflow
│   ├── CODEOWNERS
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── dependabot.yml               # Weekly npm & GitHub Actions dependency updates
├── .husky/
│   └── pre-commit                   # Runs lint-staged (ESLint + Prettier)
├── config/
│   ├── constants.js
│   ├── environments.js
│   └── globalSetup.js
├── fixtures/
│   ├── browser.fixture.js
│   ├── login.fixture.js
│   └── test.fixture.js
├── pages/
│   ├── BasePage.js                  # Shared base page class
│   ├── LoginPage.js
│   ├── InventoryPage.js
│   ├── ProductPage.js
│   ├── CartPage.js
│   ├── CheckoutPage.js
│   ├── CheckoutOverviewPage.js
│   └── CheckoutCompletePage.js
├── reporters/
│   └── CustomReporter.js            # Custom console + JSON execution summary reporter
├── test-data/
│   ├── users.json
│   ├── products.json
│   ├── checkout.json
│   ├── negativeData.json
│   ├── apiPayloads.json
│   ├── schemas.json
│   └── apiData.json
├── tests/
│   ├── login/login.spec.js
│   ├── inventory/products.spec.js
│   ├── inventory/search.spec.js
│   ├── cart/cart.spec.js
│   ├── checkout/checkout.spec.js
│   └── api/api.spec.js
├── utils/
│   ├── APIHelper.js
│   ├── AssertionHelper.js
│   ├── BaseAPI.js
│   ├── BrowserHelper.js
│   ├── DateUtil.js
│   ├── ElementUtil.js
│   ├── EnvironmentHelper.js
│   ├── FileUtil.js
│   ├── Logger.js
│   ├── RandomData.js
│   ├── RetryHelper.js
│   ├── ScreenshotUtil.js
│   └── WaitUtil.js
├── docs/                            # Representative screenshots for documentation
│   ├── allure-dashboard.png
│   ├── html-report.png
│   └── test-execution.png
├── reports/                         # Generated locally (git-ignored; keeps .gitkeep)
├── screenshots/                     # Failure screenshots (git-ignored; keeps .gitkeep)
├── videos/                          # Failure video recordings (git-ignored; keeps .gitkeep)
├── traces/                          # Trace Viewer .zip archives (git-ignored; keeps .gitkeep)
├── Dockerfile
├── docker-compose.yml
├── eslint.config.js
├── package.json
├── playwright.config.js
├── .prettierrc
├── .env.example
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── SECURITY.md
└── README.md
```

---

## Test Strategy

| Layer            | Tag                                                  | Scope                                                                                                  | Target Execution Frequency |
| ---------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------- |
| Smoke Suite      | `@smoke`                                             | Critical login, catalog render, single-item cart, full checkout, core API GET/POST                     | Every commit / PR gate     |
| Sanity Suite     | `@sanity`                                            | Core functional flows across UI & API schemas                                                          | Pre-merge verification     |
| Regression Suite | `@regression`                                        | Full 40-test matrix (40 tests per browser + API) including negative, boundary, sorting & search checks | Nightly / Release CI       |
| Domain Suites    | `@login`, `@inventory`, `@cart`, `@checkout`, `@api` | Targeted module-level execution during active feature work                                             | Local development          |

---

## Design Patterns, SOLID & DRY Principles

- **Page Object Model (POM) + Template Inheritance**: `BasePage` encapsulates common header elements (`pageTitle`, `cartLink`, `cartBadge`) and shared actions (`getPageTitle`, `goToCart`, `getCartBadgeCount`, `filterItemByExactName`), keeping concrete pages focused strictly on domain behavior.
- **Composition & Facade Pattern**: `BrowserHelper`, `ElementUtil`, `WaitUtil`, and `AssertionHelper` decouple Playwright synchronization primitives from business workflows.
- **Dependency Injection via Playwright Fixtures**: Tests declare only the fixtures they need (`authenticatedPage`, `inventoryPage`, `apiHelper`), ensuring API tests never launch unnecessary browser instances.
- **SOLID Compliance**:
  - _Single Responsibility_: `Logger` logs, `ScreenshotUtil` captures artifacts, `RandomData` generates synthetic inputs, `CustomReporter` summarizes metrics.
  - _Open/Closed_: New Page Objects extend `BasePage`; new API clients extend `BaseAPI` without altering core plumbing.
  - _Dependency Inversion_: Tests depend on Page Object abstractions and `EnvironmentHelper` rather than raw selectors or `process.env` lookups.
- **DRY Enforcement**: Shared regex escaping (`ElementUtil.exactTextRegExp`), cart badge counters (`BasePage.getCartBadgeCount`), and API request/schema plumbing (`BaseAPI`) are implemented once and reused everywhere.

---

## Installation

```bash
git clone https://github.com/<your-username>/playwright-ecommerce-automation-framework.git
cd playwright-ecommerce-automation-framework
npm install
npx playwright install
cp .env.example .env
```

---

## Configuration

| Variable           | Default                                | Description                                                                      |
| ------------------ | -------------------------------------- | -------------------------------------------------------------------------------- |
| `TEST_ENV`         | `qa`                                   | Target environment (`dev`, `qa`, `prod`)                                         |
| `BASE_URL`         | `https://www.saucedemo.com`            | Storefront base URL                                                              |
| `API_BASE_URL`     | `https://jsonplaceholder.typicode.com` | REST API base URL                                                                |
| `HEADLESS`         | `true`                                 | Headless browser execution (`true` / `false`)                                    |
| `CHROMIUM_CHANNEL` | _(unset)_                              | Optional channel (`chrome` or `msedge`) on hosts restricting downloaded binaries |
| `WORKERS`          | `4`                                    | Parallel worker count                                                            |
| `RETRIES`          | `1`                                    | Retry attempts on failure                                                        |
| `LOG_LEVEL`        | `info`                                 | Logger threshold (`debug`, `info`, `warn`, `error`)                              |

---

## Running Tests & NPM Scripts

| Command                             | Purpose                                           |
| ----------------------------------- | ------------------------------------------------- |
| `npm test`                          | Run all projects (Chromium, Firefox, WebKit, API) |
| `npm run test:chrome`               | Run UI suite on Chromium                          |
| `npm run test:firefox`              | Run UI suite on Firefox                           |
| `npm run test:webkit`               | Run UI suite on WebKit                            |
| `npm run test:api`                  | Run REST API + JSON Schema suite                  |
| `npm run test:smoke`                | Run `@smoke`-tagged tests                         |
| `npm run test:regression`           | Run `@regression`-tagged tests                    |
| `npm run test:headed`               | Run with visible browser windows                  |
| `npm run test:parallel`             | Run with 4 parallel workers                       |
| `npm run test:debug`                | Launch Playwright Inspector                       |
| `npm run report`                    | Open Playwright HTML report                       |
| `npm run allure`                    | Generate and open Allure Report                   |
| `npm run lint` / `npm run lint:fix` | Run ESLint / auto-fix issues                      |
| `npm run format`                    | Format repository with Prettier                   |
| `npm run clean`                     | Clean generated reports and `test-results/`       |

---

## Docker Execution

Run the full containerized suite (Playwright browsers + Java for Allure included):

```bash
# Build and run full E2E + Allure generation
docker compose up --build playwright-e2e

# Run API tests only
docker compose run --rm playwright-api
```

Or build directly with Docker:

```bash
docker build -t playwright-ecommerce-qa .
docker run --rm -v "$(pwd)/reports:/app/reports" playwright-ecommerce-qa
```

---

## Generate Reports

> **Note:** Full HTML reports, Allure results/reports, failure screenshots, videos, and trace files are **generated locally during test runs** and are intentionally excluded from version control (`.gitignore`) to keep the repository clean and lightweight.

Run the suites and launch interactive reports locally:

```bash
npm run test:chrome
npm run test:api
npm run allure
```

To open the Playwright HTML report after a run:

```bash
npm run report
```

---

## Sample Reports, Screenshots & CI/CD Artifacts

### Playwright HTML Report

![HTML Report](docs/html-report.png)

### Allure Dashboard

![Allure Dashboard](docs/allure-dashboard.png)

### Test Execution Summary

![Test Execution](docs/test-execution.png)

- **Custom Summary (`reports/custom-summary.json` & Console)**:

```text
============================================================
PLAYWRIGHT EXECUTION SUMMARY
============================================================
Environment : qa
Projects    : chromium, api
Status      : PASSED
Total Tests : 40
Passed      : 40
Failed      : 0
Skipped     : 0
Duration    : 58.40s
============================================================
```

- **Local Output Locations (Git-Ignored)**: `reports/html-report/index.html`, `reports/allure-report/index.html`, `screenshots/`, `videos/`, `traces/`, and `reports/failures.log`
- **CI/CD Pipeline**: `.github/workflows/playwright.yml` executes linting, full tests, Allure generation, and uploads `playwright-html-report`, `allure-report`, and `failure-artifacts` on every `push` and `pull_request`.

---

## Future Roadmap

- Enable `FEATURE_FLAGS.PRODUCT_SEARCH_ENABLED = true` when native UI search ships.
- Add visual snapshot regression baselines via `expect(page).toHaveScreenshot()`.
- Integrate Lighthouse / Web Vitals performance budgets for key storefront journeys.
- Add Slack / Microsoft Teams webhook notifications for scheduled nightly CI summaries.

---

## Contributing & License

See [CONTRIBUTING.md](./CONTRIBUTING.md), [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md), and [SECURITY.md](./SECURITY.md). Licensed under the [MIT License](./LICENSE).
