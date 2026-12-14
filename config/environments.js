import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const ENVIRONMENTS = {
  dev: {
    name: 'dev',
    baseUrl: 'https://www.saucedemo.com',
    apiBaseUrl: 'https://jsonplaceholder.typicode.com',
    retries: 0,
    timeout: 30000
  },
  qa: {
    name: 'qa',
    baseUrl: 'https://www.saucedemo.com',
    apiBaseUrl: 'https://jsonplaceholder.typicode.com',
    retries: 1,
    timeout: 30000
  },
  prod: {
    name: 'prod',
    baseUrl: 'https://www.saucedemo.com',
    apiBaseUrl: 'https://jsonplaceholder.typicode.com',
    retries: 2,
    timeout: 45000
  }
};

const ENV_ALIASES = {
  development: 'dev',
  dev: 'dev',
  qa: 'qa',
  staging: 'qa',
  production: 'prod',
  prod: 'prod'
};

/**
 * Resolves the active environment configuration from `.env` and `TEST_ENV`.
 * Explicit `BASE_URL` or `API_BASE_URL` values override environment defaults.
 *
 * @returns {{ name: string, baseUrl: string, apiBaseUrl: string, retries: number, timeout: number }}
 */
export function getEnvironmentConfig() {
  const rawEnv = (process.env.TEST_ENV || 'qa').toLowerCase().trim();
  const normalizedEnv = ENV_ALIASES[rawEnv];

  if (!normalizedEnv || !ENVIRONMENTS[normalizedEnv]) {
    const valid = Object.keys(ENV_ALIASES).join(', ');
    throw new Error(`Unsupported TEST_ENV "${rawEnv}". Supported values: ${valid}`);
  }

  const defaults = ENVIRONMENTS[normalizedEnv];

  return {
    name: defaults.name,
    baseUrl: process.env.BASE_URL || defaults.baseUrl,
    apiBaseUrl: process.env.API_BASE_URL || defaults.apiBaseUrl,
    retries: Number(process.env.RETRIES ?? defaults.retries),
    timeout: Number(process.env.TIMEOUT ?? defaults.timeout)
  };
}

export default ENVIRONMENTS;
