import { Locator, Page, expect } from '@playwright/test';
import { chooseOption, chooseSuggestion, inputGroup } from '../utils/oxd';

export class RecPerfTableComponent {
  /** @description Column headers of the result table */
  private readonly columnHeaders = this.page.getByRole('columnheader');

  /** @description Data rows of the result table */
  private readonly rows = this.page.locator('.oxd-table-body').getByRole('row');

  /** @description Result counter shown above the table once a query has returned */
  private readonly recordCount = this.page.getByText(/\(\d+\) Records? Found/).first();

  /** @description Button that applies the filter form */
  private readonly searchButton = this.page.getByRole('button', { name: 'Search' });

  /** @description Spinner shown while the table is loading */
  private readonly spinner = this.page.locator('.oxd-loading-spinner');

  constructor(private readonly page: Page) {}

  /**
   * @description Asserts the table offers every expected column.
   * @param {string[]} names - Column titles
   * @returns {Promise<void>}
   */
  async assertColumns(names: string[]): Promise<void> {
    for (const name of names) {
      await expect(this.columnHeaders.filter({ hasText: name }).first()).toBeVisible();
      console.log(`[RecPerfTableComponent]-Asserted: column "${name}" is visible`);
    }

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks a value in a drop-down of the filter form.
   * @param {string} label - Filter label
   * @param {string} option - Option text
   * @returns {Promise<void>}
   */
  async filterByOption(label: string, option: string): Promise<void> {
    const group = inputGroup(this.page, label);
    await chooseOption(group, option);
    console.log(`[RecPerfTableComponent]-Selected "${option}" in the ${label} filter`);

    await expect(group).toContainText(option);
    console.log(`[RecPerfTableComponent]-Asserted: ${label} filter shows "${option}"`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks a suggestion in a type-ahead of the filter form.
   * @param {string} label - Filter label
   * @param {string} query - Text to type
   * @param {string} option - Suggestion to click
   * @returns {Promise<void>}
   */
  async filterBySuggestion(label: string, query: string, option: string): Promise<void> {
    const group = inputGroup(this.page, label);
    await chooseSuggestion(group, query, option);
    console.log(`[RecPerfTableComponent]-Picked "${option}" in the ${label} filter`);

    await expect(group.getByRole('textbox')).toHaveValue(new RegExp(query));
    console.log(`[RecPerfTableComponent]-Asserted: ${label} filter holds the suggestion`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Applies the filters and waits for the refreshed result.
   * @returns {Promise<void>}
   */
  async search(): Promise<void> {
    const loaded = this.page.waitForResponse((r) => r.url().includes('/api/v2/') && r.url().includes('limit='));
    await this.searchButton.click();
    console.log('[RecPerfTableComponent]-Clicked Search');

    await loaded;
    await expect(this.spinner).toHaveCount(0);
    console.log('[RecPerfTableComponent]-Asserted: table finished loading');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the row identified by a unique text shows all expected values.
   * @param {string} key - Text unique to the row
   * @param {string[]} values - Values the row must show
   * @returns {Promise<void>}
   */
  async assertRow(key: string, values: string[] = []): Promise<void> {
    const row = this.row(key);
    await expect(row).toBeVisible();
    console.log(`[RecPerfTableComponent]-Asserted: row "${key}" is listed`);

    for (const value of values) {
      await expect(row).toContainText(value);
      console.log(`[RecPerfTableComponent]-Asserted: row "${key}" shows "${value}"`);
    }

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the row has cells showing exactly these values.
   * @param {string} key - Text unique to the row
   * @param {string[]} values - Exact cell texts
   * @returns {Promise<void>}
   */
  async assertCells(key: string, values: string[]): Promise<void> {
    for (const value of values) {
      await expect(this.row(key).getByRole('cell', { name: value, exact: true })).toBeVisible();
      console.log(`[RecPerfTableComponent]-Asserted: row "${key}" has a cell "${value}"`);
    }

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts a record is not part of an already loaded result.
   * @param {string} key - Text unique to the row
   * @returns {Promise<void>}
   */
  async assertNoRow(key: string): Promise<void> {
    await expect(this.spinner).toHaveCount(0);
    await expect(this.row(key)).toHaveCount(0);
    console.log(`[RecPerfTableComponent]-Asserted: row "${key}" is not listed`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the result is not empty and every row carries the same value.
   * @param {string} value - Value expected in each row
   * @returns {Promise<void>}
   */
  async assertEveryRowContains(value: string): Promise<void> {
    await expect(this.recordCount).toBeVisible();
    console.log('[RecPerfTableComponent]-Asserted: result counter is visible');

    await expect(this.rows.first()).toBeVisible();
    console.log('[RecPerfTableComponent]-Asserted: at least one row is listed');

    await expect(this.rows.filter({ hasNotText: value })).toHaveCount(0);
    console.log(`[RecPerfTableComponent]-Asserted: every row shows "${value}"`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the edit form of a row through its pencil button.
   * @param {string} key - Text unique to the row
   * @returns {Promise<void>}
   */
  async editRow(key: string): Promise<void> {
    await this.row(key).locator('button:has(i.bi-pencil-fill)').click();
    console.log(`[RecPerfTableComponent]-Clicked edit on row "${key}"`);

    await expect(this.searchButton).toBeHidden();
    console.log('[RecPerfTableComponent]-Asserted: the list page was left');

    await this.page.waitForTimeout(3_000);
  }

  private row(key: string): Locator {
    return this.rows.filter({ hasText: key });
  }
}
