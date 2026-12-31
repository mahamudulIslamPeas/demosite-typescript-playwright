import { Locator, Page, expect } from '@playwright/test';

export class DashboardPage {
  /** @description Top bar breadcrumb heading of the dashboard */
  private readonly dashboardHeading = this.page.getByRole('heading', { name: 'Dashboard' });

  /** @description Left sidebar navigation */
  private readonly sidePanel = this.page.getByRole('navigation', { name: 'Sidepanel' });

  /** @description OrangeHRM brand banner at the top of the left sidebar */
  private readonly brandLogo = this.sidePanel.getByRole('img', { name: 'client brand banner' });

  /** @description Avatar of the logged-in user in the top-right corner */
  private readonly userAvatar = this.page.getByRole('banner').getByRole('img', { name: 'profile picture' });

  /** @description Name of the logged-in user in the top-right corner */
  private readonly userName = this.page.locator('.oxd-userdropdown-name');

  constructor(private readonly page: Page) {}

  private widget(title: string): Locator {
    return this.page
      .locator('.oxd-sheet.orangehrm-dashboard-widget')
      .filter({ has: this.page.locator('.orangehrm-dashboard-widget-name').getByText(title, { exact: true }) });
  }

  /**
   * @description Asserts the dashboard is open, by URL and page heading.
   * @returns {Promise<void>}
   */
  async assertLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/dashboard\/index/);
    console.log('[DashboardPage]-Asserted: URL contains /dashboard/index');

    await expect(this.dashboardHeading).toBeVisible();
    console.log('[DashboardPage]-Asserted: heading "Dashboard" is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts every given entry is offered in the left sidebar.
   * @param {string[]} items - Exact menu entry names
   * @returns {Promise<void>}
   */
  async assertSideMenuItems(items: string[]): Promise<void> {
    for (const item of items) {
      await expect(this.sidePanel.getByRole('link', { name: item, exact: true })).toBeVisible();
      console.log(`[DashboardPage]-Asserted: sidebar entry "${item}" is visible`);
    }

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the Quick Launch widget offers the given shortcut buttons.
   * @param {string[]} shortcuts - Exact shortcut names
   * @returns {Promise<void>}
   */
  async assertQuickLaunchShortcuts(shortcuts: string[]): Promise<void> {
    const quickLaunch = this.widget('Quick Launch');

    await expect(quickLaunch).toBeVisible();
    console.log('[DashboardPage]-Asserted: Quick Launch widget is visible');

    for (const shortcut of shortcuts) {
      await expect(quickLaunch.getByRole('button', { name: shortcut, exact: true })).toBeVisible();
      console.log(`[DashboardPage]-Asserted: shortcut "${shortcut}" is visible`);
    }

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the Time at Work widget is dated for today: it prints the Monday to
   *   Sunday range of the current week and a "Today" total.
   * @param {Date} today - The date the widget should cover
   * @returns {Promise<void>}
   */
  async assertTimeAtWorkCoversDate(today: Date): Promise<void> {
    const daysSinceMonday = (today.getDay() + 6) % 7;
    const format = (offset: number): string =>
      new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
      });
    const week = `${format(-daysSinceMonday)} - ${format(6 - daysSinceMonday)}`;
    const timeAtWork = this.widget('Time at Work');

    await expect(timeAtWork.getByText(week, { exact: true })).toBeVisible();
    console.log(`[DashboardPage]-Asserted: Time at Work shows the current week "${week}"`);

    await expect(timeAtWork.getByText(/\d+h \d+m Today/)).toBeVisible();
    console.log('[DashboardPage]-Asserted: Time at Work shows the total for today');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the My Actions widget shows pending items or its empty state.
   * @returns {Promise<void>}
   */
  async assertMyActionsWidget(): Promise<void> {
    const myActions = this.widget('My Actions');

    await expect(myActions).toBeVisible();
    console.log('[DashboardPage]-Asserted: My Actions widget is visible');

    await expect(myActions.getByText(/\(\d+\) |No Pending Actions/).first()).toBeVisible();
    console.log('[DashboardPage]-Asserted: My Actions shows pending items or an empty state');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Scrolls to the Buzz feed widget and asserts it is shown.
   * @returns {Promise<void>}
   */
  async assertBuzzWidget(): Promise<void> {
    const buzz = this.widget('Buzz Latest Posts');

    await buzz.scrollIntoViewIfNeeded();
    console.log('[DashboardPage]-Scrolled to the Buzz widget');

    await expect(buzz).toBeInViewport();
    console.log('[DashboardPage]-Asserted: Buzz Latest Posts widget is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the OrangeHRM logo is rendered in the top-left corner.
   * @returns {Promise<void>}
   */
  async assertLogo(): Promise<void> {
    await expect(this.brandLogo).toBeInViewport();
    console.log('[DashboardPage]-Asserted: brand logo is on screen');

    await expect(this.brandLogo).toHaveAttribute('src', /orangehrm-logo/);
    console.log('[DashboardPage]-Asserted: the logo is the OrangeHRM image');

    await expect(this.brandLogo).not.toHaveJSProperty('naturalWidth', 0);
    console.log('[DashboardPage]-Asserted: logo image loaded');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the top-right corner identifies the logged-in user.
   * @returns {Promise<void>}
   */
  async assertUserProfileShown(): Promise<void> {
    await expect(this.userAvatar).toBeVisible();
    console.log('[DashboardPage]-Asserted: user avatar is visible');

    await expect(this.userName).toHaveText(/\S/);
    console.log('[DashboardPage]-Asserted: user name is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens a module from the left sidebar.
   * @param {string} name - Exact menu entry name
   * @returns {Promise<void>}
   */
  async openModule(name: string): Promise<void> {
    await this.sidePanel.getByRole('link', { name, exact: true }).click();
    console.log(`[DashboardPage]-Clicked sidebar entry "${name}"`);

    await expect(this.page.getByRole('heading', { name, exact: true })).toBeVisible();
    console.log(`[DashboardPage]-Asserted: top bar heading is "${name}"`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the landing page of a module opened from the sidebar.
   * @param {string} path - URL path the module should land on
   * @param {string} title - Title of the page card
   * @returns {Promise<void>}
   */
  async assertModuleLanding(path: string, title: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${path}$`));
    console.log(`[DashboardPage]-Asserted: URL ends with ${path}`);

    await expect(this.page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    console.log(`[DashboardPage]-Asserted: page title "${title}" is visible`);

    await this.page.waitForTimeout(3_000);
  }
}
