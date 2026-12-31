import { Page, expect } from '@playwright/test';
import { chooseOption, chooseSuggestion, inputGroup } from '../utils/oxd';

export class VacancyFormPage {
  /** @description Vacancy name group with input and error */
  private readonly nameGroup = inputGroup(this.page, 'Vacancy Name');

  /** @description Vacancy name input */
  private readonly nameInput = this.nameGroup.getByRole('textbox');

  /** @description Job title drop-down group */
  private readonly jobTitleGroup = inputGroup(this.page, 'Job Title');

  /** @description Hiring manager type-ahead group */
  private readonly hiringManagerGroup = inputGroup(this.page, 'Hiring Manager');

  /** @description Number of positions group */
  private readonly positionsGroup = inputGroup(this.page, 'Number of Positions');

  /** @description Row holding the Active switch */
  private readonly activeRow = this.page.locator('.orangerhrm-switch-wrapper').filter({
    has: this.page.getByText('Active', { exact: true }),
  });

  /** @description Submit button of the form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Title of the edit form */
  private readonly editHeading = this.page.getByRole('heading', { name: 'Edit Vacancy' });

  constructor(private readonly page: Page) {}

  /**
   * @description Types the vacancy name.
   * @param {string} name - Vacancy name
   * @returns {Promise<void>}
   */
  async fillName(name: string): Promise<void> {
    await this.nameInput.fill(name);
    console.log('[VacancyFormPage]-Filled the vacancy name');

    await expect(this.nameInput).toHaveValue(name);
    console.log('[VacancyFormPage]-Asserted: vacancy name holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the job title.
   * @param {string} jobTitle - Job title text
   * @returns {Promise<void>}
   */
  async selectJobTitle(jobTitle: string): Promise<void> {
    await chooseOption(this.jobTitleGroup, jobTitle);
    console.log('[VacancyFormPage]-Selected the job title');

    await expect(this.jobTitleGroup).toContainText(jobTitle);
    console.log('[VacancyFormPage]-Asserted: job title is selected');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the hiring manager through the type-ahead.
   * @param {string} query - Text to type
   * @param {string} fullName - Suggestion to click
   * @returns {Promise<void>}
   */
  async selectHiringManager(query: string, fullName: string): Promise<void> {
    await chooseSuggestion(this.hiringManagerGroup, query, fullName);
    console.log('[VacancyFormPage]-Picked the hiring manager');

    await expect(this.hiringManagerGroup.getByRole('textbox')).toHaveValue(new RegExp(query));
    console.log('[VacancyFormPage]-Asserted: hiring manager is filled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Types the number of positions.
   * @param {string} positions - Raw input, which may be invalid on purpose
   * @returns {Promise<void>}
   */
  async fillPositions(positions: string): Promise<void> {
    await this.positionsGroup.getByRole('textbox').fill(positions);
    console.log(`[VacancyFormPage]-Filled number of positions with ${positions}`);

    await expect(this.positionsGroup.getByRole('textbox')).toHaveValue(positions);
    console.log('[VacancyFormPage]-Asserted: number of positions holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the Active switch state.
   * @param {boolean} active - Expected state
   * @returns {Promise<void>}
   */
  async assertActive(active: boolean): Promise<void> {
    await expect(this.activeRow.getByRole('checkbox')).toBeChecked({ checked: active });
    console.log(`[VacancyFormPage]-Asserted: Active checked is ${active}`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Flips the Active switch off.
   * @returns {Promise<void>}
   */
  async deactivate(): Promise<void> {
    await this.activeRow.locator('.oxd-switch-input').click();
    console.log('[VacancyFormPage]-Switched Active off');

    await expect(this.activeRow.getByRole('checkbox')).not.toBeChecked();
    console.log('[VacancyFormPage]-Asserted: Active is unchecked');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Waits until the edit form has been filled with the stored vacancy.
   * @param {string} name - Stored vacancy name
   * @returns {Promise<void>}
   */
  async assertEditing(name: string): Promise<void> {
    await expect(this.editHeading).toBeVisible();
    console.log('[VacancyFormPage]-Asserted: Edit Vacancy heading is visible');

    await expect(this.nameInput).toHaveValue(name);
    console.log('[VacancyFormPage]-Asserted: stored vacancy name is loaded');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Submits the form.
   * @returns {Promise<void>}
   */
  async save(): Promise<void> {
    await this.saveButton.click();
    console.log('[VacancyFormPage]-Clicked Save');

    await expect(this.saveButton).toBeVisible();
    console.log('[VacancyFormPage]-Asserted: form is still rendered');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Submits changes to a stored vacancy and waits until the server accepts them.
   * @returns {Promise<void>}
   */
  async saveChanges(): Promise<void> {
    const updated = this.page.waitForResponse(
      (r) => r.request().method() === 'PUT' && r.url().includes('/recruitment/vacancies/'),
    );
    await this.saveButton.click();
    console.log('[VacancyFormPage]-Clicked Save');

    expect((await updated).ok()).toBeTruthy();
    console.log('[VacancyFormPage]-Asserted: the server accepted the update');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the save was accepted.
   * @returns {Promise<void>}
   */
  async assertSaved(): Promise<void> {
    await expect(this.page).toHaveURL(/addJobVacancy\/\d+$/);
    console.log('[VacancyFormPage]-Asserted: URL points at the stored vacancy');

    await expect(this.editHeading).toBeVisible();
    console.log('[VacancyFormPage]-Asserted: Edit Vacancy heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the name and job title are flagged as missing and nothing was stored.
   * @returns {Promise<void>}
   */
  async assertRequiredErrors(): Promise<void> {
    for (const group of [this.nameGroup, this.jobTitleGroup, this.hiringManagerGroup]) {
      await expect(group.getByText('Required', { exact: true })).toBeVisible();
      console.log('[VacancyFormPage]-Asserted: Required message is shown on a mandatory field');
    }

    await expect(this.page).toHaveURL(/addJobVacancy$/);
    console.log('[VacancyFormPage]-Asserted: vacancy was not created');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the number of positions was rejected and nothing was stored.
   * @param {string} message - Expected validation message
   * @returns {Promise<void>}
   */
  async assertPositionsError(message: string): Promise<void> {
    await expect(this.positionsGroup.getByText(message, { exact: true })).toBeVisible();
    console.log(`[VacancyFormPage]-Asserted: positions error "${message}" is shown`);

    await expect(this.page).toHaveURL(/addJobVacancy$/);
    console.log('[VacancyFormPage]-Asserted: vacancy was not created');

    await this.page.waitForTimeout(3_000);
  }
}
