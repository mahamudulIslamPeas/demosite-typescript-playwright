import { Page, expect } from '@playwright/test';

export class RecPerfNavigationComponent {
  /** @description Left side panel holding the module links */
  private readonly sidePanel = this.page.getByRole('navigation', { name: 'Sidepanel' });

  /** @description Module menu shown in the top bar */
  private readonly topMenu = this.page.getByRole('navigation', { name: 'Topbar Menu' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens a module from the side panel.
   * @param {string} moduleName - Link text, for example Recruitment
   * @returns {Promise<void>}
   */
  async openModule(moduleName: string): Promise<void> {
    await this.page.goto('/web/index.php/dashboard/index');
    console.log('[RecPerfNavigationComponent]-Navigated to the dashboard');

    await this.sidePanel.getByRole('link', { name: moduleName, exact: true }).click();
    console.log(`[RecPerfNavigationComponent]-Clicked the ${moduleName} side panel link`);

    await expect(this.topMenu).toBeVisible();
    console.log('[RecPerfNavigationComponent]-Asserted: top bar menu is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks a plain top bar tab and checks the resulting address.
   * @param {string} tab - Tab text
   * @param {RegExp} url - Expected address of the opened page
   * @returns {Promise<void>}
   */
  async openTab(tab: string, url: RegExp): Promise<void> {
    await this.topMenu.getByRole('link', { name: tab, exact: true }).click();
    console.log(`[RecPerfNavigationComponent]-Clicked the ${tab} tab`);

    await expect(this.page).toHaveURL(url);
    console.log(`[RecPerfNavigationComponent]-Asserted: URL matches ${url}`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Expands a top bar drop-down, picks an entry and checks the resulting address.
   * @param {string} menu - Drop-down title
   * @param {string} item - Menu entry text
   * @param {RegExp} url - Expected address of the opened page
   * @returns {Promise<void>}
   */
  async openMenuItem(menu: string, item: string, url: RegExp): Promise<void> {
    await this.topMenu.getByText(menu).first().click();
    console.log(`[RecPerfNavigationComponent]-Expanded the ${menu} menu`);

    await expect(this.topMenu.getByRole('menuitem', { name: item, exact: true })).toBeVisible();
    console.log(`[RecPerfNavigationComponent]-Asserted: ${item} entry is visible`);

    await this.topMenu.getByRole('menuitem', { name: item, exact: true }).click();
    console.log(`[RecPerfNavigationComponent]-Clicked the ${item} entry`);

    await expect(this.page).toHaveURL(url);
    console.log(`[RecPerfNavigationComponent]-Asserted: URL matches ${url}`);

    await this.page.waitForTimeout(3_000);
  }
}
