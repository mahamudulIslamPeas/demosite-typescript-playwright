import { Page, expect } from '@playwright/test';
import { chooseOption, inputGroup } from '../utils/oxd';

export class AdminRecordFormPage {
  /** @description Save button of the entry form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Toast message area */
  private readonly toast = this.page.locator('.oxd-toast');

  constructor(private readonly page: Page) {}

  /**
   * @description Fills a labelled text field of a job title, nationality or location form.
   * @param {string} label - Field label
   * @param {string} value - Text to enter
   * @returns {Promise<void>}
   */
  async fillField(label: string, value: string): Promise<void> {
    const field = inputGroup(this.page, label).getByRole('textbox');
    await field.fill(value);
    console.log(`[AdminRecordFormPage]-Filled ${label}`);

    await expect(field).toHaveValue(value);
    console.log(`[AdminRecordFormPage]-Asserted: ${label} holds the value`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks an option of a labelled drop-down.
   * @param {string} label - Field label
   * @param {string} option - Option text
   * @returns {Promise<void>}
   */
  async selectField(label: string, option: string): Promise<void> {
    const group = inputGroup(this.page, label);
    await chooseOption(group, option);
    console.log(`[AdminRecordFormPage]-Selected ${option} for ${label}`);

    await expect(group.locator('.oxd-select-text-input')).toHaveText(option);
    console.log(`[AdminRecordFormPage]-Asserted: ${label} shows ${option}`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Saves a valid record and checks the success toast.
   * @returns {Promise<void>}
   */
  async saveSuccessfully(): Promise<void> {
    await this.saveButton.click();
    console.log('[AdminRecordFormPage]-Clicked Save');

    await expect(this.toast).toContainText('Successfully Saved');
    console.log('[AdminRecordFormPage]-Asserted: success toast is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Save and asserts the field is rejected as required.
   * @param {string} label - Field label expected to be flagged
   * @returns {Promise<void>}
   */
  async saveExpectingRequired(label: string): Promise<void> {
    const url = this.page.url();
    await this.saveButton.click();
    console.log('[AdminRecordFormPage]-Clicked Save');

    await expect(inputGroup(this.page, label).locator('.oxd-input-field-error-message')).toHaveText(
      'Required',
    );
    console.log(`[AdminRecordFormPage]-Asserted: ${label} shows "Required"`);

    await expect(this.page).toHaveURL(url);
    console.log('[AdminRecordFormPage]-Asserted: still on the form');

    await this.page.waitForTimeout(3_000);
  }
}
