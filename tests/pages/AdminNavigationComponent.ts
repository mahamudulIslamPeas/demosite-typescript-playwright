import { Page, expect } from '@playwright/test';

export class AdminNavigationComponent {
  /** @description Admin link in the left side panel */
  private readonly adminLink = this.page.getByRole('link', { name: 'Admin', exact: true });

  /** @description Horizontal Admin menu in the top bar */
  private readonly topMenu = this.page.getByRole('navigation', { name: 'Topbar Menu' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the dashboard, the neutral starting point for menu navigation.
   * @returns {Promise<void>}
   */
  async gotoDashboard(): Promise<void> {
    await this.page.goto('/web/index.php/dashboard/index');
    console.log('[AdminNavigationComponent]-Navigated to the dashboard');

    await expect(this.adminLink).toBeVisible();
    console.log('[AdminNavigationComponent]-Asserted: Admin sidebar link is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Admin in the sidebar.
   * @returns {Promise<void>}
   */
  async openAdminFromSidebar(): Promise<void> {
    await this.adminLink.click();
    console.log('[AdminNavigationComponent]-Clicked the Admin sidebar link');

    await this.page.waitForURL('**/admin/viewSystemUsers');
    console.log('[AdminNavigationComponent]-Reached the System Users URL');

    await expect(this.topMenu).toBeVisible();
    console.log('[AdminNavigationComponent]-Asserted: Admin top menu is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens a page listed under one of the top menu drop-downs.
   * @param {string} group - Drop-down name, e.g. Job
   * @param {string} item - Menu item name, e.g. Job Titles
   * @returns {Promise<void>}
   */
  async openMenuItem(group: string, item: string): Promise<void> {
    await this.topMenu.getByText(group, { exact: true }).click();
    console.log(`[AdminNavigationComponent]-Opened the ${group} menu`);

    const menuItem = this.topMenu.getByRole('menuitem', { name: item, exact: true });
    await expect(menuItem).toBeVisible();
    console.log(`[AdminNavigationComponent]-Asserted: ${item} menu item is visible`);

    await menuItem.click();
    console.log(`[AdminNavigationComponent]-Clicked ${item}`);

    await expect(menuItem).toBeHidden();
    console.log('[AdminNavigationComponent]-Asserted: the menu closed');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens a page linked directly from the top menu.
   * @param {string} name - Link text, e.g. Nationalities
   * @returns {Promise<void>}
   */
  async openTopLink(name: string): Promise<void> {
    await this.topMenu.getByRole('link', { name, exact: true }).click();
    console.log(`[AdminNavigationComponent]-Clicked the ${name} top menu link`);

    await expect(this.topMenu).toBeVisible();
    console.log('[AdminNavigationComponent]-Asserted: Admin top menu is visible');

    await this.page.waitForTimeout(3_000);
  }
}
