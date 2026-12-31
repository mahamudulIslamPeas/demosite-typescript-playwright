import { Page, expect } from '@playwright/test';

export class MyTrackersPage {
  /** @description Title of the logged-in user's tracker list */
  private readonly heading = this.page.getByRole('heading', { name: 'My Performance Trackers' });

  /** @description Data rows of the tracker table */
  private readonly rows = this.page.locator('.oxd-table-body').getByRole('row');

  /** @description Button that opens the new log dialog */
  private readonly addLogButton = this.page.getByRole('button', { name: 'Add Log' });

  /** @description New log dialog */
  private readonly dialog = this.page.getByRole('dialog');

  constructor(private readonly page: Page) {}

  /**
   * @description Opens My Trackers.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/performance/viewMyPerformanceTrackerList');
    console.log('[MyTrackersPage]-Navigated to My Trackers');

    await expect(this.heading).toBeVisible();
    console.log('[MyTrackersPage]-Asserted: My Performance Trackers heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts a tracker assigned to the user is listed.
   * @param {string} name - Tracker name
   * @returns {Promise<void>}
   */
  async assertTrackerListed(name: string): Promise<void> {
    await expect(this.rows.filter({ hasText: name })).toBeVisible();
    console.log(`[MyTrackersPage]-Asserted: tracker "${name}" is listed`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens a tracker through its View button.
   * @param {string} name - Tracker name
   * @returns {Promise<void>}
   */
  async openTracker(name: string): Promise<void> {
    await this.rows.filter({ hasText: name }).getByRole('button', { name: 'View' }).click();
    console.log(`[MyTrackersPage]-Opened tracker "${name}"`);

    await expect(this.page.getByRole('heading', { name })).toBeVisible();
    console.log('[MyTrackersPage]-Asserted: tracker title is shown');

    await expect(this.addLogButton).toBeVisible();
    console.log('[MyTrackersPage]-Asserted: Add Log button is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Records a positive log entry on the open tracker.
   * @param {string} achievement - Text of the Log field
   * @param {string} comment - Comment text
   * @returns {Promise<void>}
   */
  async addLog(achievement: string, comment: string): Promise<void> {
    await this.addLogButton.click();
    console.log('[MyTrackersPage]-Clicked Add Log');

    await expect(this.dialog).toBeVisible();
    console.log('[MyTrackersPage]-Asserted: log dialog is open');

    const fields = this.dialog.getByPlaceholder('Type here');
    await fields.first().fill(achievement);
    console.log('[MyTrackersPage]-Filled the log achievement');

    await expect(fields.first()).toHaveValue(achievement);
    console.log('[MyTrackersPage]-Asserted: achievement holds the value');

    await this.dialog.getByRole('button', { name: 'Positive' }).click();
    console.log('[MyTrackersPage]-Marked the log as positive');

    await expect(this.dialog.getByRole('button', { name: 'Positive' })).toBeVisible();
    console.log('[MyTrackersPage]-Asserted: rating buttons are shown');

    await fields.last().fill(comment);
    console.log('[MyTrackersPage]-Filled the log comment');

    await expect(fields.last()).toHaveValue(comment);
    console.log('[MyTrackersPage]-Asserted: comment holds the value');

    await this.dialog.getByRole('button', { name: 'Save' }).click();
    console.log('[MyTrackersPage]-Clicked Save');

    await expect(this.dialog).toBeHidden();
    console.log('[MyTrackersPage]-Asserted: log dialog closed');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Reloads the tracker and asserts the log entry was stored.
   * @param {string} achievement - Log title
   * @param {string} comment - Log comment
   * @returns {Promise<void>}
   */
  async assertLogListed(achievement: string, comment: string): Promise<void> {
    await this.page.reload();
    console.log('[MyTrackersPage]-Reloaded the tracker');

    await expect(this.page.getByRole('heading', { name: achievement, exact: true })).toBeVisible();
    console.log('[MyTrackersPage]-Asserted: log entry title is listed');

    await expect(this.page.getByText(comment, { exact: true })).toBeVisible();
    console.log('[MyTrackersPage]-Asserted: log comment is listed');

    await this.page.waitForTimeout(3_000);
  }
}
