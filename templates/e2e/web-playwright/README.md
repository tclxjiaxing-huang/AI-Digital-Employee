# Web Playwright Baseline

用于为 Web 项目初始化最小 Playwright E2E 基线。

## Included Files

- `playwright.config.ts`
- `e2e/fixtures.ts`
- `e2e/pages/AppShellPage.ts`
- `e2e/smoke.spec.ts`
- `docs/testing/e2e-env.md`
- `docs/testing/e2e-accounts.md`
- `scripts/e2e/check-env.sh`
- `scripts/e2e/bootstrap.sh`
- `scripts/e2e/seed-data.sh`
- `scripts/e2e/teardown-data.sh`

## First Validation Command

- `pnpm exec playwright test e2e/smoke.spec.ts`
- `npm exec playwright test e2e/smoke.spec.ts`
- `npx playwright test e2e/smoke.spec.ts`

只选择与项目包管理器匹配的一条。
