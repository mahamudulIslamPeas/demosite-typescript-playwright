import { Locator, Page, expect } from '@playwright/test';
import { chooseOption, inputGroup } from '../utils/oxd';

export type CalendarDate = { year: number; month: number; day: number };

export class EmployeeProfilePage {
  /** @description Spinner shown while a form loads its data */
  private readonly formLoader = this.page.locator('.oxd-form-loader');

  /** @description First Name input of Personal Details, filled once the record is loaded */
  private readonly firstNameInput = this.page.getByPlaceholder('First Name');

  /** @description Nationality dropdown group of Personal Details */
  private readonly nationalityGroup = inputGroup(this.page, 'Nationality');

  /** @description Work telephone input of Contact Details */
  private readonly workPhoneInput = inputGroup(this.page, 'Work').getByRole('textbox');

  /** @description Work Email input of Contact Details */
  private readonly workEmailInput = inputGroup(this.page, 'Work Email').getByRole('textbox');

  /** @description Validation message under Work Email */
  private readonly workEmailError = inputGroup(this.page, 'Work Email').locator(
    '.oxd-input-field-error-message',
  );

  /** @description Joined Date input of the Job tab */
  private readonly joinedDateInput = inputGroup(this.page, 'Joined Date').getByRole('textbox');

  /** @description Job Title dropdown group of the Job tab */
  private readonly jobTitleGroup = inputGroup(this.page, 'Job Title');

  /** @description Employment Status dropdown group of the Job tab */
  private readonly employmentStatusGroup = inputGroup(this.page, 'Employment Status');

  /** @description Save button of the first form on the tab */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' }).first();

  /** @description Toast notification shown after an operation */
  private readonly toast = this.page.locator('.oxd-toast');

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the Personal Details of an employee.
   * @param {number} empNumber - Internal employee number
   * @returns {Promise<void>}
   */
  async goto(empNumber: number): Promise<void> {
    await this.page.goto(`/web/index.php/pim/viewPersonalDetails/empNumber/${empNumber}`);
    console.log('[EmployeeProfilePage]-Navigated to the employee profile');

    await expect(this.firstNameInput).not.toHaveValue('');
    console.log('[EmployeeProfilePage]-Asserted: profile data is loaded');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Switches to a profile tab.
   * @param {string} tab - Tab caption, e.g. Contact Details
   * @returns {Promise<void>}
   */
  async openTab(tab: string): Promise<void> {
    const link = this.page.getByRole('tab').getByRole('link', { name: tab, exact: true });
    await link.click();
    console.log(`[EmployeeProfilePage]-Clicked the ${tab} tab`);

    await expect(this.page).toHaveURL((await link.getAttribute('href')) ?? '');
    console.log(`[EmployeeProfilePage]-Asserted: URL is the ${tab} tab`);

    await expect(this.formLoader).toHaveCount(0);
    console.log('[EmployeeProfilePage]-Asserted: tab content is loaded');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks a nationality on Personal Details.
   * @param {string} nationality - Option text
   * @returns {Promise<void>}
   */
  async selectNationality(nationality: string): Promise<void> {
    await chooseOption(this.nationalityGroup, nationality);
    console.log('[EmployeeProfilePage]-Selected nationality');

    await this.assertSelected(this.nationalityGroup, nationality);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the stored nationality.
   * @param {string} nationality - Expected option text
   * @returns {Promise<void>}
   */
  async assertNationality(nationality: string): Promise<void> {
    await this.assertSelected(this.nationalityGroup, nationality);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills the work telephone and work email.
   * @param {string} phone - Work telephone
   * @param {string} email - Work email
   * @returns {Promise<void>}
   */
  async fillWorkContact(phone: string, email: string): Promise<void> {
    await this.workPhoneInput.fill(phone);
    console.log('[EmployeeProfilePage]-Filled work telephone');

    await expect(this.workPhoneInput).toHaveValue(phone);
    console.log('[EmployeeProfilePage]-Asserted: work telephone holds the value');

    await this.workEmailInput.fill(email);
    console.log('[EmployeeProfilePage]-Filled work email');

    await expect(this.workEmailInput).toHaveValue(email);
    console.log('[EmployeeProfilePage]-Asserted: work email holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the stored work telephone and work email.
   * @param {string} phone - Expected telephone
   * @param {string} email - Expected email
   * @returns {Promise<void>}
   */
  async assertWorkContact(phone: string, email: string): Promise<void> {
    await expect(this.workPhoneInput).toHaveValue(phone);
    console.log('[EmployeeProfilePage]-Asserted: work telephone persisted');

    await expect(this.workEmailInput).toHaveValue(email);
    console.log('[EmployeeProfilePage]-Asserted: work email persisted');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills only the work email.
   * @param {string} email - Work email
   * @returns {Promise<void>}
   */
  async fillWorkEmail(email: string): Promise<void> {
    await this.workEmailInput.fill(email);
    console.log('[EmployeeProfilePage]-Filled work email');

    await expect(this.workEmailInput).toHaveValue(email);
    console.log('[EmployeeProfilePage]-Asserted: work email holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Save on input that is expected to be rejected, and checks the format message.
   * @returns {Promise<void>}
   */
  async saveAndAssertEmailFormatError(): Promise<void> {
    await this.saveButton.click();
    console.log('[EmployeeProfilePage]-Clicked Save');

    await expect(this.workEmailError).toHaveText('Expected format: admin@example.com');
    console.log('[EmployeeProfilePage]-Asserted: email format message is shown');

    await expect(this.toast.filter({ hasText: 'Successfully' })).toHaveCount(0);
    console.log('[EmployeeProfilePage]-Asserted: nothing was saved');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills the Job tab.
   * @param {CalendarDate} joined - Join date
   * @param {string} jobTitle - Job title option
   * @param {string} status - Employment status option
   * @returns {Promise<void>}
   */
  async fillJobDetails(joined: CalendarDate, jobTitle: string, status: string): Promise<void> {
    const date = await this.formatDate(joined);
    await this.joinedDateInput.fill(date);
    console.log('[EmployeeProfilePage]-Filled Joined Date');

    await expect(this.joinedDateInput).toHaveValue(date);
    console.log('[EmployeeProfilePage]-Asserted: Joined Date holds the value');

    await chooseOption(this.jobTitleGroup, jobTitle);
    console.log('[EmployeeProfilePage]-Selected job title');

    await this.assertSelected(this.jobTitleGroup, jobTitle);

    await chooseOption(this.employmentStatusGroup, status);
    console.log('[EmployeeProfilePage]-Selected employment status');

    await this.assertSelected(this.employmentStatusGroup, status);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the stored job details.
   * @param {CalendarDate} joined - Expected join date
   * @param {string} jobTitle - Expected job title
   * @param {string} status - Expected employment status
   * @returns {Promise<void>}
   */
  async assertJobDetails(joined: CalendarDate, jobTitle: string, status: string): Promise<void> {
    await expect(this.joinedDateInput).toHaveValue(await this.formatDate(joined));
    console.log('[EmployeeProfilePage]-Asserted: Joined Date persisted');

    await this.assertSelected(this.jobTitleGroup, jobTitle);
    await this.assertSelected(this.employmentStatusGroup, status);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Saves the form of the current tab.
   * @returns {Promise<void>}
   */
  async save(): Promise<void> {
    await this.saveButton.click();
    console.log('[EmployeeProfilePage]-Clicked Save');

    await expect(this.toast.filter({ hasText: 'Successfully Updated' })).toBeVisible();
    console.log('[EmployeeProfilePage]-Asserted: update toast is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Reloads the current tab so later assertions read persisted data.
   * @returns {Promise<void>}
   */
  async reload(): Promise<void> {
    await this.page.reload();
    console.log('[EmployeeProfilePage]-Reloaded the page');

    await expect(this.saveButton).toBeVisible();
    console.log('[EmployeeProfilePage]-Asserted: form is displayed');

    await expect(this.formLoader).toHaveCount(0);
    console.log('[EmployeeProfilePage]-Asserted: form data is loaded');

    await this.page.waitForTimeout(3_000);
  }

  private async assertSelected(group: Locator, option: string): Promise<void> {
    await expect(group.locator('.oxd-select-text-input')).toHaveText(option);
    console.log(`[EmployeeProfilePage]-Asserted: dropdown shows "${option}"`);
  }

  // The date format is a global demo setting, so it is read from the placeholder.
  private async formatDate({ year, month, day }: CalendarDate): Promise<string> {
    const format = (await this.joinedDateInput.getAttribute('placeholder')) ?? 'yyyy-mm-dd';
    return format
      .replace('yyyy', String(year))
      .replace('mm', String(month).padStart(2, '0'))
      .replace('dd', String(day).padStart(2, '0'));
  }
}
