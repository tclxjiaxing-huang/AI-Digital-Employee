# H5 Playwright Baseline

用于为 H5 项目初始化最小 Playwright 基线，重点覆盖移动视口、触屏交互与移动容器差异。

## Included Files

- `playwright.config.ts`
- `e2e/smoke.spec.ts`
- `docs/testing/e2e-env.md`
- `scripts/e2e/check-env.sh`
- `scripts/e2e/bootstrap.sh`
- `scripts/e2e/seed-data.sh`
- `scripts/e2e/teardown-data.sh`

## First Validation Command

- `pnpm exec playwright test e2e/smoke.spec.ts`
- `npm exec playwright test e2e/smoke.spec.ts`
- `npx playwright test e2e/smoke.spec.ts`
