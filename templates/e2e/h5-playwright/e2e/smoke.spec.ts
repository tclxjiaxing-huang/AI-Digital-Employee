import { test, expect } from '@playwright/test';

test('@smoke h5 home page is reachable', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('app-shell')).toBeVisible();
});
