# E2E Baseline Rollout Plan

## Phase 1

- Web + Playwright
- H5 + Playwright
- Electron + Playwright

## Required Deliverables

- `docs/testing/e2e-env.md`
- `docs/testing/e2e-accounts.md`
- `scripts/e2e/check-env.sh`
- `scripts/e2e/bootstrap.sh`
- `scripts/e2e/seed-data.sh`
- `scripts/e2e/teardown-data.sh`
- `playwright.config.ts`
- `e2e/smoke.spec.ts`
- `e2e/fixtures.ts`

## Success Bar

- New machine can run `check-env`
- Baseline can run a smoke test
- Project has one stable happy path entry point
