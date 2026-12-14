# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `1.x`   | Yes       |

## Reporting a Vulnerability

Please **do not** open public GitHub issues for security vulnerabilities or leaked credentials.

1. Report suspected vulnerabilities privately via GitHub Security Advisories or contact the repository maintainers directly.
2. Include reproduction steps, affected files, and potential impact.
3. Maintainers will acknowledge receipt within 48 hours and coordinate a fix before public disclosure.

## Credential Hygiene

- Never commit `.env` files, API tokens, or private keys.
- Use `.env.example` with non-sensitive defaults and GitHub Actions Secrets for protected environments.
- Dependabot and CodeQL run weekly to detect vulnerable dependencies and static code issues.
