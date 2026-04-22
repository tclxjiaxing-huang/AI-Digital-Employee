import { expect, Page } from '@playwright/test';

export class AppShellPage {
  constructor(private readonly page: Page) {}

  async gotoHome() {
    await this.page.goto('/');
  }

  async expectHomeReady() {
    await expect(this.page.getByTestId('app-shell')).toBeVisible();
  }
}
