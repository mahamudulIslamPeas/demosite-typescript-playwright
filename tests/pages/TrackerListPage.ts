import { Page, expect } from '@playwright/test';

export class TrackerListPage {
  /** @description Title of the tracker configuration list */
  private readonly heading = this.page.getByRole('heading', { name: 'Performance Trackers', exact: true });

  /** @description Button that opens the new tracker form */
  private readonly addButton = this.page.getByRole('button', { name: 'Add' });

  /** @description Title of the new tracker form */
  private readonly addHeading = this.page.getByRole('heading', { name: 'Add Performance Tracker' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the tracker configuration list.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/performance/viewPerformanceTracker');
    console.log('[TrackerListPage]-Navigated to the tracker configuration');

    await expect(this.heading).toBeVisible();
    console.log('[TrackerListPage]-Asserted: Performance Trackers heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the new tracker form.
   * @returns {Promise<void>}
   */
  async openAddForm(): Promise<void> {
    await this.addButton.click();
    console.log('[TrackerListPage]-Clicked Add');

    await expect(this.addHeading).toBeVisible();
    console.log('[TrackerListPage]-Asserted: Add Performance Tracker form is shown');

    await this.page.waitForTimeout(3_000);
  }
}
