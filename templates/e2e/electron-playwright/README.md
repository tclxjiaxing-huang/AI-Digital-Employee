# Electron Playwright Baseline

用于为 Electron 项目初始化最小 Playwright 基线，重点覆盖应用启动、窗口可见性与基础桌面冒烟。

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
