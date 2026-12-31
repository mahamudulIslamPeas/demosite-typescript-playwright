import { Page, expect } from '@playwright/test';
import { chooseOption, inputGroup } from '../utils/oxd';

export class KpiFormPage {
  /** @description KPI name group */
  private readonly nameGroup = inputGroup(this.page, 'Key Performance Indicator');

  /** @description Job title drop-down group */
  private readonly jobTitleGroup = inputGroup(this.page, 'Job Title');

  /** @description Minimum rating group */
  private readonly minGroup = inputGroup(this.page, 'Minimum Rating');

  /** @description Maximum rating group */
  private readonly maxGroup = inputGroup(this.page, 'Maximum Rating');

  /** @description Submit button of the form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  constructor(private readonly page: Page) {}

  /**
   * @description Types the KPI name.
   * @param {string} name - KPI name
   * @returns {Promise<void>}
   */
  async fillName(name: string): Promise<void> {
    await this.nameGroup.getByRole('textbox').fill(name);
    console.log('[KpiFormPage]-Filled the KPI name');

    await expect(this.nameGroup.getByRole('textbox')).toHaveValue(name);
    console.log('[KpiFormPage]-Asserted: KPI name holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the job title of the KPI.
   * @param {string} jobTitle - Job title text
   * @returns {Promise<void>}
   */
  async selectJobTitle(jobTitle: string): Promise<void> {
    await chooseOption(this.jobTitleGroup, jobTitle);
    console.log('[KpiFormPage]-Selected the job title');

    await expect(this.jobTitleGroup).toContainText(jobTitle);
    console.log('[KpiFormPage]-Asserted: job title is selected');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Types both rating bounds; empty strings clear the pre-filled defaults.
   * @param {string} minimum - Minimum rating
   * @param {string} maximum - Maximum rating
   * @returns {Promise<void>}
   */
  async fillRatings(minimum: string, maximum: string): Promise<void> {
    await this.minGroup.getByRole('textbox').fill(minimum);
    console.log(`[KpiFormPage]-Filled the minimum rating with "${minimum}"`);

    await expect(this.minGroup.getByRole('textbox')).toHaveValue(minimum);
    console.log('[KpiFormPage]-Asserted: minimum rating holds the value');

    await this.maxGroup.getByRole('textbox').fill(maximum);
    console.log(`[KpiFormPage]-Filled the maximum rating with "${maximum}"`);

    await expect(this.maxGroup.getByRole('textbox')).toHaveValue(maximum);
    console.log('[KpiFormPage]-Asserted: maximum rating holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Submits the form.
   * @returns {Promise<void>}
   */
  async save(): Promise<void> {
    await this.saveButton.click();
    console.log('[KpiFormPage]-Clicked Save');

    await expect(this.saveButton.or(this.page.getByRole('button', { name: 'Search' })).first()).toBeVisible();
    console.log('[KpiFormPage]-Asserted: form or KPI list is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the save returned to the KPI list.
   * @returns {Promise<void>}
   */
  async assertSaved(): Promise<void> {
    await expect(this.page).toHaveURL(/performance\/searchKpi/);
    console.log('[KpiFormPage]-Asserted: returned to the KPI list');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts both rating bounds are flagged and nothing was stored.
   * @returns {Promise<void>}
   */
  async assertRatingOrderErrors(): Promise<void> {
    await expect(this.minGroup.getByText('Minimum Rating should be less than Maximum Rating')).toBeVisible();
    console.log('[KpiFormPage]-Asserted: minimum rating error is shown');

    await expect(this.maxGroup.getByText('Maximum Rating should be greater than Minimum Rating')).toBeVisible();
    console.log('[KpiFormPage]-Asserted: maximum rating error is shown');

    await expect(this.page).toHaveURL(/saveKpi$/);
    console.log('[KpiFormPage]-Asserted: KPI was not created');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts every mandatory field is flagged and nothing was stored.
   * @returns {Promise<void>}
   */
  async assertRequiredErrors(): Promise<void> {
    for (const group of [this.nameGroup, this.jobTitleGroup, this.minGroup, this.maxGroup]) {
      await expect(group.getByText('Required', { exact: true })).toBeVisible();
      console.log('[KpiFormPage]-Asserted: Required message is shown on a mandatory field');
    }

    await expect(this.page).toHaveURL(/saveKpi$/);
    console.log('[KpiFormPage]-Asserted: KPI was not created');

    await this.page.waitForTimeout(3_000);
  }
}
