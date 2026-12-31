import { test as base, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { adminPassword, adminUsername } from '../utils/env';

type AuthFixtures = {
  authenticatedPage: Page;
};

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginWithValidCredentials(adminUsername, adminPassword);
    await use(page);
  },
});

export { expect } from '@playwright/test';
