import { test as base } from '@playwright/test';

export const test = base.extend({
  baseUrl: async ({}, use) => {
    await use(process.env.E2E_BASE_URL || 'http://127.0.0.1:3000');
  },
});

export const expect = test.expect;
