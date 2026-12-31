import { Locator, Page, expect } from '@playwright/test';

export class AdminListComponent {
  /** @description Add button above the record table */
  private readonly addButton = this.page.getByRole('button', { name: 'Add' });

  /** @description Record counter, e.g. "(5) Records Found" */
  private readonly recordCount = this.page.getByText(/\(\d+\) Records? Found/);

  /** @description Data rows of the record table */
  private readonly rows = this.page.locator('.oxd-table-card');

  /** @description Bulk delete button shown once a row is selected */
  private readonly deleteSelectedButton = this.page.getByRole('button', { name: 'Delete Selected' });

  /** @description Delete confirmation dialog */
  private readonly confirmDialog = this.page.getByRole('dialog');

  /** @description Confirm button of the delete dialog */
  private readonly confirmDeleteButton = this.confirmDialog.getByRole('button', { name: 'Yes, Delete' });

  /** @description Toast message area */
  private readonly toast = this.page.locator('.oxd-toast');

  constructor(private readonly page: Page) {}

  private rowWithCell(value: string): Locator {
    return this.rows.filter({ has: this.page.getByRole('cell', { name: value, exact: true }) });
  }

  /**
   * @description Asserts the list heading, column headers, counter and at least one row.
   * @param {string} heading - Page heading
   * @param {string[]} columns - Expected column header texts
   * @returns {Promise<void>}
   */
  async assertListLoaded(heading: string, columns: string[]): Promise<void> {
    await expect(this.page.getByRole('heading', { name: heading })).toBeVisible();
    console.log(`[AdminListComponent]-Asserted: "${heading}" heading is visible`);

    for (const column of columns) {
      await expect(this.page.getByRole('columnheader', { name: column })).toBeVisible();
      console.log(`[AdminListComponent]-Asserted: "${column}" column is visible`);
    }

    await expect(this.rows.first()).toBeVisible();
    console.log('[AdminListComponent]-Asserted: at least one record row is listed');

    await expect(this.recordCount).toBeVisible();
    console.log('[AdminListComponent]-Asserted: record counter is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Add and waits for the entry form.
   * @param {string} formHeading - Heading of the form that opens
   * @returns {Promise<void>}
   */
  async clickAdd(formHeading: string): Promise<void> {
    await this.addButton.click();
    console.log('[AdminListComponent]-Clicked Add');

    await expect(this.page.getByRole('heading', { name: formHeading })).toBeVisible();
    console.log(`[AdminListComponent]-Asserted: "${formHeading}" form is open`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts a row holding a cell with exactly this value is listed.
   * @param {string} value - Cell text identifying the record
   * @returns {Promise<void>}
   */
  async assertRecordListed(value: string): Promise<void> {
    await expect(this.rowWithCell(value)).toBeVisible();
    console.log(`[AdminListComponent]-Asserted: "${value}" is listed`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Reloads the list and asserts the record is gone from the server data.
   * @param {string} value - Cell text identifying the record
   * @returns {Promise<void>}
   */
  async assertRecordRemovedAfterReload(value: string): Promise<void> {
    await this.page.reload();
    console.log('[AdminListComponent]-Reloaded the list');

    await expect(this.rows.first()).toBeVisible();
    console.log('[AdminListComponent]-Asserted: the list has loaded again');

    await expect(this.rowWithCell(value)).toHaveCount(0);
    console.log(`[AdminListComponent]-Asserted: "${value}" is not listed`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Ticks the checkbox of one record.
   * @param {string} value - Cell text identifying the record
   * @returns {Promise<void>}
   */
  async selectRecord(value: string): Promise<void> {
    const row = this.rowWithCell(value);
    await row.locator('.oxd-checkbox-input').click();
    console.log(`[AdminListComponent]-Selected "${value}"`);

    await expect(row.getByRole('checkbox')).toBeChecked();
    console.log('[AdminListComponent]-Asserted: the row checkbox is checked');

    await expect(this.deleteSelectedButton).toBeEnabled();
    console.log('[AdminListComponent]-Asserted: Delete Selected is available');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Delete Selected and checks the confirmation dialog.
   * @returns {Promise<void>}
   */
  async clickDeleteSelected(): Promise<void> {
    await this.deleteSelectedButton.click();
    console.log('[AdminListComponent]-Clicked Delete Selected');

    await expect(this.confirmDialog).toContainText('Are you Sure?');
    console.log('[AdminListComponent]-Asserted: confirmation dialog is open');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Confirms the deletion and checks the success toast.
   * @returns {Promise<void>}
   */
  async confirmDelete(): Promise<void> {
    await this.confirmDeleteButton.click();
    console.log('[AdminListComponent]-Confirmed the deletion');

    await expect(this.toast).toContainText('Successfully Deleted');
    console.log('[AdminListComponent]-Asserted: deletion success toast is shown');

    await expect(this.confirmDialog).toBeHidden();
    console.log('[AdminListComponent]-Asserted: confirmation dialog is closed');

    await this.page.waitForTimeout(3_000);
  }
}
