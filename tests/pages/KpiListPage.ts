import { Page, expect } from '@playwright/test';

export class KpiListPage {
  /** @description Title of the KPI list */
  private readonly heading = this.page.getByRole('heading', { name: 'Key Performance Indicators for Job Title' });

  /** @description Button that opens the new KPI form */
  private readonly addButton = this.page.getByRole('button', { name: 'Add' });

  /** @description Title of the new KPI form */
  private readonly addTitle = this.page.getByText('Add Key Performance Indicator', { exact: true });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the KPI list.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/performance/searchKpi');
    console.log('[KpiListPage]-Navigated to the KPI list');

    await expect(this.heading).toBeVisible();
    console.log('[KpiListPage]-Asserted: KPI heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the KPI list is on screen.
   * @returns {Promise<void>}
   */
  async assertLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
    console.log('[KpiListPage]-Asserted: KPI heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the new KPI form.
   * @returns {Promise<void>}
   */
  async openAddForm(): Promise<void> {
    await this.addButton.click();
    console.log('[KpiListPage]-Clicked Add');

    await expect(this.addTitle).toBeVisible();
    console.log('[KpiListPage]-Asserted: Add KPI form is shown');

    await this.page.waitForTimeout(3_000);
  }
}
