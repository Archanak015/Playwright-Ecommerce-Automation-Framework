import path from 'path';

export const ROOT_DIR = process.cwd();

export const PATHS = {
  REPORTS_DIR: path.resolve(ROOT_DIR, 'reports'),
  HTML_REPORT_DIR: path.resolve(ROOT_DIR, 'reports', 'html-report'),
  ALLURE_RESULTS_DIR: path.resolve(ROOT_DIR, 'reports', 'allure-results'),
  SCREENSHOTS_DIR: path.resolve(ROOT_DIR, 'screenshots'),
  VIDEOS_DIR: path.resolve(ROOT_DIR, 'videos'),
  TRACES_DIR: path.resolve(ROOT_DIR, 'traces'),
  TEST_DATA_DIR: path.resolve(ROOT_DIR, 'test-data'),
  EXECUTION_LOG: path.resolve(ROOT_DIR, 'reports', 'execution.log'),
  FAILURE_LOG: path.resolve(ROOT_DIR, 'reports', 'failures.log')
};

export const TIMEOUTS = {
  TEST: 45000,
  EXPECT: 10000,
  ACTION: 15000,
  NAVIGATION: 30000,
  API_RESPONSE_MAX_MS: 5000
};

export const ROUTES = {
  LOGIN: '/',
  INVENTORY: '/inventory.html',
  PRODUCT_DETAILS: '/inventory-item.html',
  CART: '/cart.html',
  CHECKOUT_STEP_ONE: '/checkout-step-one.html',
  CHECKOUT_STEP_TWO: '/checkout-step-two.html',
  CHECKOUT_COMPLETE: '/checkout-complete.html'
};

export const SORT_OPTIONS = {
  NAME_ASC: 'az',
  NAME_DESC: 'za',
  PRICE_ASC: 'lohi',
  PRICE_DESC: 'hilo'
};

export const PAGE_TITLES = {
  INVENTORY: 'Products',
  CART: 'Your Cart',
  CHECKOUT_INFO: 'Checkout: Your Information',
  CHECKOUT_OVERVIEW: 'Checkout: Overview',
  CHECKOUT_COMPLETE: 'Checkout: Complete!'
};

export const TAX_RATE = 0.08;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  NOT_FOUND: 404
};

export const FEATURE_FLAGS = {
  // SauceDemo does not currently expose a native product search bar.
  // Enable this flag if testing a fork or future release that adds search.
  PRODUCT_SEARCH_ENABLED: false
};
