# Contributing to Playwright E-commerce Automation Framework

Thank you for contributing! We welcome improvements to test coverage, Page Objects, utilities, reporting, and CI workflows.

## Development Workflow

1. **Fork & Branch**

   ```bash
   git checkout -b feat/<short-descriptive-name>
   ```

2. **Install Dependencies & Browsers**

   ```bash
   npm install
   npx playwright install
   cp .env.example .env
   ```

3. **Coding Standards**

   - Extend `BasePage` for new UI Page Objects and `BaseAPI` for new API clients.
   - Use Playwright's Locator API (`page.locator()`, `getByRole()`, `getByTestId()`).
   - **Never** use `page.waitForTimeout()` or hardcode test data inside `.spec.js` files.
   - Add relevant tags (`@smoke`, `@sanity`, `@regression`, and domain tags like `@cart`) to every new test.
   - Document public classes and methods with JSDoc comments.

4. **Pre-Commit Verification**

   ```bash
   npm run lint
   npm run format
   npm run test:smoke
   npm run test:api
   ```

5. **Pull Request**

   Open a PR using `.github/PULL_REQUEST_TEMPLATE.md` and link any related issue.
