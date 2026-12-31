import { Page, expect } from '@playwright/test';
import { chooseOption, inputGroup } from '../utils/oxd';
import { CalendarDate } from './EmployeeProfilePage';

export class EmployeeRecordsPage {
  /** @description Content area of the profile tab */
  private readonly content = this.page.locator('.oxd-layout-context');

  /** @description Save button of the open add form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Toast notification shown after an operation */
  private readonly toast = this.page.locator('.oxd-toast');

  /** @description Rows of all record tables on the tab */
  private readonly rows = this.page.locator('.oxd-table-body .oxd-table-card');

  /** @description Button shown once rows are selected */
  private readonly deleteSelectedButton = this.page.getByRole('button', { name: 'Delete Selected' });

  /** @description Confirmation dialog of a deletion */
  private readonly confirmDialog = this.page.getByRole('dialog');

  /** @description Confirm button inside the deletion dialog */
  private readonly confirmDeleteButton = this.page.getByRole('button', { name: 'Yes, Delete' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the add form of a record section by clicking its Add button.
   * @param {string} section - Heading of the section, e.g. Education
   * @param {string} formTitle - Heading expected on the opened form
   * @returns {Promise<void>}
   */
  async openAddForm(section: string, formTitle: string): Promise<void> {
    await this.content
      .locator('div')
      .filter({ has: this.page.getByRole('heading', { name: section, exact: true }) })
      .filter({ has: this.page.getByRole('button', { name: 'Add' }) })
      .last()
      .getByRole('button', { name: 'Add' })
      .first()
      .click();
    console.log(`[EmployeeRecordsPage]-Clicked Add in ${section}`);

    await expect(this.page.getByRole('heading', { name: formTitle })).toBeVisible();
    console.log(`[EmployeeRecordsPage]-Asserted: "${formTitle}" form is open`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills a labelled text input of the add form.
   * @param {string} label - Field label
   * @param {string} value - Value to type
   * @returns {Promise<void>}
   */
  async fillField(label: string, value: string): Promise<void> {
    const input = inputGroup(this.content, label).getByRole('textbox');
    await input.fill(value);
    console.log(`[EmployeeRecordsPage]-Filled ${label}`);

    await expect(input).toHaveValue(value);
    console.log(`[EmployeeRecordsPage]-Asserted: ${label} holds the value`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills a labelled date input in the format the application asks for.
   * @param {string} label - Field label
   * @param {CalendarDate} date - Date to enter
   * @returns {Promise<void>}
   */
  async fillDate(label: string, date: CalendarDate): Promise<void> {
    const input = inputGroup(this.content, label).getByRole('textbox');
    const value = await this.formatDate(label, date);
    await input.fill(value);
    console.log(`[EmployeeRecordsPage]-Filled ${label}`);

    await expect(input).toHaveValue(value);
    console.log(`[EmployeeRecordsPage]-Asserted: ${label} holds the date`);

    // Closes the calendar popup so it cannot cover the next control.
    await this.page.getByRole('heading', { level: 6 }).first().click();
    console.log('[EmployeeRecordsPage]-Closed the calendar');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks an option from a labelled dropdown of the add form.
   * @param {string} label - Field label
   * @param {string} option - Option text
   * @returns {Promise<void>}
   */
  async selectOption(label: string, option: string): Promise<void> {
    const group = inputGroup(this.content, label);
    await chooseOption(group, option);
    console.log(`[EmployeeRecordsPage]-Selected ${label}`);

    await expect(group.locator('.oxd-select-text-input')).toHaveText(option);
    console.log(`[EmployeeRecordsPage]-Asserted: ${label} shows "${option}"`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Chooses the immigration document type.
   * @param {string} document - Passport or Visa
   * @returns {Promise<void>}
   */
  async chooseDocument(document: string): Promise<void> {
    await this.content.getByText(document, { exact: true }).click();
    console.log(`[EmployeeRecordsPage]-Chose document ${document}`);

    await expect(this.content.getByRole('radio', { name: document })).toBeChecked();
    console.log(`[EmployeeRecordsPage]-Asserted: ${document} is selected`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Saves the add form.
   * @returns {Promise<void>}
   */
  async save(): Promise<void> {
    await this.saveButton.click();
    console.log('[EmployeeRecordsPage]-Clicked Save');

    await expect(this.toast.filter({ hasText: 'Successfully Saved' })).toBeVisible();
    console.log('[EmployeeRecordsPage]-Asserted: success toast is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies one table row contains all the given values.
   * @param {string[]} values - Cell texts expected in the same row; the first identifies the row
   * @returns {Promise<void>}
   */
  async assertRow(values: string[]): Promise<void> {
    const row = this.rows.filter({ hasText: values[0] });
    await expect(row).toHaveCount(1);
    console.log(`[EmployeeRecordsPage]-Asserted: a row for "${values[0]}" exists`);

    for (const value of values) {
      await expect(row.getByRole('cell').getByText(value, { exact: true })).toBeVisible();
      console.log(`[EmployeeRecordsPage]-Asserted: row shows "${value}"`);
    }

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies a table row shows the given date in the application's format.
   * @param {string} rowText - Text identifying the row
   * @param {CalendarDate} date - Expected date
   * @returns {Promise<void>}
   */
  async assertRowDate(rowText: string, date: CalendarDate): Promise<void> {
    // The table follows the global date format, which is either year-month-day or year-day-month.
    const row = this.rows.filter({ hasText: rowText });
    const iso = [date.year, date.month, date.day].map((part) => String(part).padStart(2, '0'));
    const [year, month, day] = iso;
    await expect(row).toContainText(new RegExp(`${year}-${month}-${day}|${year}-${day}-${month}`));
    console.log('[EmployeeRecordsPage]-Asserted: row shows the expected date');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Selects the checkbox of a record row.
   * @param {string} rowText - Text identifying the row
   * @returns {Promise<void>}
   */
  async selectRow(rowText: string): Promise<void> {
    const row = this.rows.filter({ hasText: rowText });
    await row.locator('.oxd-checkbox-input').click();
    console.log('[EmployeeRecordsPage]-Selected the row checkbox');

    await expect(row.getByRole('checkbox')).toBeChecked();
    console.log('[EmployeeRecordsPage]-Asserted: checkbox is checked');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Deletes the selected rows, confirms, and checks the named row is gone.
   * @param {string} rowText - Text identifying the deleted row
   * @returns {Promise<void>}
   */
  async deleteSelected(rowText: string): Promise<void> {
    await this.deleteSelectedButton.click();
    console.log('[EmployeeRecordsPage]-Clicked Delete Selected');

    await expect(this.confirmDialog).toContainText('Are you Sure?');
    console.log('[EmployeeRecordsPage]-Asserted: confirmation dialog is shown');

    await this.confirmDeleteButton.click();
    console.log('[EmployeeRecordsPage]-Confirmed the deletion');

    await expect(this.toast.filter({ hasText: 'Successfully Deleted' })).toBeVisible();
    console.log('[EmployeeRecordsPage]-Asserted: deletion toast is shown');

    await expect(this.rows.filter({ hasText: rowText })).toHaveCount(0);
    console.log('[EmployeeRecordsPage]-Asserted: the row is removed');

    await this.page.waitForTimeout(3_000);
  }

  private async formatDate(label: string, { year, month, day }: CalendarDate): Promise<string> {
    const input = inputGroup(this.content, label).getByRole('textbox');
    const format = (await input.getAttribute('placeholder')) ?? 'yyyy-mm-dd';
    return format
      .replace('yyyy', String(year))
      .replace('mm', String(month).padStart(2, '0'))
      .replace('dd', String(day).padStart(2, '0'));
  }
}
