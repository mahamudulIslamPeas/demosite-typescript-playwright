import { Page, expect } from '@playwright/test';
import { chooseOption, inputGroup } from '../utils/oxd';

export class CandidateFormPage {
  /** @description First name input */
  private readonly firstNameInput = this.page.getByPlaceholder('First Name');

  /** @description Last name input */
  private readonly lastNameInput = this.page.getByPlaceholder('Last Name');

  /** @description Full name group holding both name errors */
  private readonly fullNameGroup = inputGroup(this.page, 'Full Name');

  /** @description Vacancy drop-down group */
  private readonly vacancyGroup = inputGroup(this.page, 'Vacancy');

  /** @description Email group with input and error */
  private readonly emailGroup = inputGroup(this.page, 'Email');

  /** @description Resume file input */
  private readonly resumeInput = this.page.locator('input[type="file"]');

  /** @description Submit button of the form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Title of the stored candidate record shown after saving */
  private readonly profileHeading = this.page.getByRole('heading', { name: 'Candidate Profile' });

  constructor(private readonly page: Page) {}

  /**
   * @description Types the candidate's name.
   * @param {string} firstName - First name
   * @param {string} lastName - Last name
   * @returns {Promise<void>}
   */
  async fillName(firstName: string, lastName: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    console.log('[CandidateFormPage]-Filled the first name');

    await expect(this.firstNameInput).toHaveValue(firstName);
    console.log('[CandidateFormPage]-Asserted: first name holds the value');

    await this.lastNameInput.fill(lastName);
    console.log('[CandidateFormPage]-Filled the last name');

    await expect(this.lastNameInput).toHaveValue(lastName);
    console.log('[CandidateFormPage]-Asserted: last name holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the vacancy applied for.
   * @param {string} vacancy - Vacancy name
   * @returns {Promise<void>}
   */
  async selectVacancy(vacancy: string): Promise<void> {
    await chooseOption(this.vacancyGroup, vacancy);
    console.log('[CandidateFormPage]-Selected the vacancy');

    await expect(this.vacancyGroup).toContainText(vacancy);
    console.log('[CandidateFormPage]-Asserted: vacancy is selected');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Types the email address.
   * @param {string} email - Raw input, which may be invalid on purpose
   * @returns {Promise<void>}
   */
  async fillEmail(email: string): Promise<void> {
    await this.emailGroup.getByRole('textbox').fill(email);
    console.log('[CandidateFormPage]-Filled the email');

    await expect(this.emailGroup.getByRole('textbox')).toHaveValue(email);
    console.log('[CandidateFormPage]-Asserted: email holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Attaches a resume file.
   * @param {string} filePath - Path of the file to upload
   * @param {string} fileName - Name the form is expected to show
   * @returns {Promise<void>}
   */
  async attachResume(filePath: string, fileName: string): Promise<void> {
    await this.resumeInput.setInputFiles(filePath);
    console.log('[CandidateFormPage]-Chose the resume file');

    await expect(this.page.getByText(fileName, { exact: true })).toBeVisible();
    console.log('[CandidateFormPage]-Asserted: chosen file name is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Submits the form.
   * @returns {Promise<void>}
   */
  async save(): Promise<void> {
    await this.saveButton.click();
    console.log('[CandidateFormPage]-Clicked Save');

    await expect(this.saveButton.or(this.profileHeading).first()).toBeVisible();
    console.log('[CandidateFormPage]-Asserted: form or candidate record is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the mandatory name and email fields are flagged and nothing was stored.
   * @returns {Promise<void>}
   */
  async assertRequiredErrors(): Promise<void> {
    await expect(this.fullNameGroup.getByText('Required', { exact: true })).toHaveCount(2);
    console.log('[CandidateFormPage]-Asserted: first and last name are Required');

    await expect(this.emailGroup.getByText('Required', { exact: true })).toBeVisible();
    console.log('[CandidateFormPage]-Asserted: email is Required');

    await expect(this.page).toHaveURL(/addCandidate$/);
    console.log('[CandidateFormPage]-Asserted: candidate was not created');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the email format was rejected and nothing was stored.
   * @returns {Promise<void>}
   */
  async assertEmailFormatError(): Promise<void> {
    await expect(this.emailGroup.getByText('Expected format: admin@example.com')).toBeVisible();
    console.log('[CandidateFormPage]-Asserted: email format error is shown');

    await expect(this.page).toHaveURL(/addCandidate$/);
    console.log('[CandidateFormPage]-Asserted: candidate was not created');

    await this.page.waitForTimeout(3_000);
  }
}
