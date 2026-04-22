import { test } from './fixtures';
import { AppShellPage } from './pages/AppShellPage';

test('@smoke home page is reachable', async ({ page }) => {
  const app = new AppShellPage(page);

  await app.gotoHome();
  await app.expectHomeReady();
});
