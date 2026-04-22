import { _electron as electron, test, expect } from '@playwright/test';

test('@smoke electron app launches', async () => {
  const app = await electron.launch({ args: ['.'] });
  const page = await app.firstWindow();

  await expect(page.getByTestId('app-shell')).toBeVisible();

  await app.close();
});
