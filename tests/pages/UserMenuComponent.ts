import { Page, expect } from '@playwright/test';

export class UserMenuComponent {
  /** @description Avatar and name toggle in the top-right corner of the top bar */
  private readonly userDropdown = this.page.locator('.oxd-userdropdown-tab');

  /** @description Logout entry of the opened user menu */
  private readonly logoutItem = this.page.getByRole('menuitem', { name: 'Logout' });

  constructor(private readonly page: Page) {}

  /**
   * @description Signs the current user out through the top-right user menu.
   * @returns {Promise<void>}
   */
  async logout(): Promise<void> {
    await this.userDropdown.click();
    console.log('[UserMenuComponent]-Opened the user menu');

    await expect(this.logoutItem).toBeVisible();
    console.log('[UserMenuComponent]-Asserted: logout entry is visible');

    await this.logoutItem.click();
    console.log('[UserMenuComponent]-Clicked logout');

    await expect(this.page).toHaveURL(/\/auth\/login/);
    console.log('[UserMenuComponent]-Asserted: redirected to the login page');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Presses the browser Back button.
   * @returns {Promise<void>}
   */
  async pressBrowserBack(): Promise<void> {
    await this.page.goBack();
    console.log('[UserMenuComponent]-Pressed the browser Back button');

    // Chromium can repaint the cached dashboard before its 401 responses send it to the login page.
    await expect(this.page).toHaveURL(/\/auth\/login/);
    console.log('[UserMenuComponent]-Asserted: the application is on the login page');

    await this.page.waitForTimeout(3_000);
  }
}
