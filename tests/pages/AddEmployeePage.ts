import { readFileSync } from 'node:fs';
import { Page, expect } from '@playwright/test';
import { inputGroup } from '../utils/oxd';

export class AddEmployeePage {
  /** @description Title of the Add Employee form */
  private readonly heading = this.page.getByRole('heading', { name: 'Add Employee' });

  /** @description First Name input */
  private readonly firstNameInput = this.page.getByPlaceholder('First Name');

  /** @description Last Name input */
  private readonly lastNameInput = this.page.getByPlaceholder('Last Name');

  /** @description Employee Id input, pre-filled by the application */
  private readonly employeeIdInput = inputGroup(this.page, 'Employee Id').getByRole('textbox');

  /** @description Validation message under First Name */
  private readonly firstNameError = this.page
    .locator('.oxd-input-group')
    .filter({ has: this.page.getByPlaceholder('First Name') })
    .last()
    .locator('.oxd-input-field-error-message');

  /** @description Validation message under Last Name */
  private readonly lastNameError = this.page
    .locator('.oxd-input-group')
    .filter({ has: this.page.getByPlaceholder('Last Name') })
    .last()
    .locator('.oxd-input-field-error-message');

  /** @description Validation message under Employee Id */
  private readonly employeeIdError = inputGroup(this.page, 'Employee Id').locator(
    '.oxd-input-field-error-message',
  );

  /** @description Hidden file input behind the profile photo area */
  private readonly photoInput = this.page.locator('input[type="file"]');

  /** @description Profile photo preview of the form, or photo of the saved profile */
  private readonly profilePhoto = this.page
    .locator('.oxd-layout-context')
    .getByRole('img', { name: 'profile picture' });

  /** @description Validation message of the photo upload area */
  private readonly photoError = this.page
    .locator('.orangehrm-employee-image .oxd-input-field-error-message');

  /** @description Save button of the form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Toast notification shown after an operation */
  private readonly toast = this.page.locator('.oxd-toast');

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the Add Employee form and waits for the generated Id.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/pim/addEmployee');
    console.log('[AddEmployeePage]-Navigated to Add Employee');

    await expect(this.heading).toBeVisible();
    console.log('[AddEmployeePage]-Asserted: form heading is visible');

    await expect(this.employeeIdInput).not.toHaveValue('');
    console.log('[AddEmployeePage]-Asserted: an Employee Id is generated');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills the first name.
   * @param {string} firstName - First name
   * @returns {Promise<void>}
   */
  async fillFirstName(firstName: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    console.log('[AddEmployeePage]-Filled First Name');

    await expect(this.firstNameInput).toHaveValue(firstName);
    console.log('[AddEmployeePage]-Asserted: First Name holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills the last name.
   * @param {string} lastName - Last name
   * @returns {Promise<void>}
   */
  async fillLastName(lastName: string): Promise<void> {
    await this.lastNameInput.fill(lastName);
    console.log('[AddEmployeePage]-Filled Last Name');

    await expect(this.lastNameInput).toHaveValue(lastName);
    console.log('[AddEmployeePage]-Asserted: Last Name holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Replaces the generated Employee Id.
   * @param {string} employeeId - Id to enter
   * @returns {Promise<void>}
   */
  async fillEmployeeId(employeeId: string): Promise<void> {
    await this.employeeIdInput.fill(employeeId);
    console.log('[AddEmployeePage]-Filled Employee Id');

    await expect(this.employeeIdInput).toHaveValue(employeeId);
    console.log('[AddEmployeePage]-Asserted: Employee Id holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Uploads a file through the profile photo area.
   * @param {string} filePath - File to upload
   * @returns {Promise<void>}
   */
  async uploadPhoto(filePath: string): Promise<void> {
    await this.photoInput.setInputFiles(filePath);
    console.log('[AddEmployeePage]-Chose a profile photo file');

    await expect(this.profilePhoto).toBeVisible();
    console.log('[AddEmployeePage]-Asserted: photo area is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the chosen image is previewed in the photo area.
   * @returns {Promise<void>}
   */
  async assertPhotoPreview(): Promise<void> {
    await expect(this.profilePhoto).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
    console.log('[AddEmployeePage]-Asserted: the uploaded image is previewed');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Saves a valid form and waits for the new profile.
   * @returns {Promise<void>}
   */
  async saveSuccessfully(): Promise<void> {
    const employeeId = await this.employeeIdInput.inputValue();
    await this.saveButton.click();
    console.log('[AddEmployeePage]-Clicked Save');

    await expect(this.toast.filter({ hasText: 'Successfully Saved' })).toBeVisible();
    console.log('[AddEmployeePage]-Asserted: success toast is shown');

    await expect(this.page).toHaveURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+/);
    console.log('[AddEmployeePage]-Asserted: redirected to the employee profile');

    await expect(this.employeeIdInput).toHaveValue(employeeId);
    console.log('[AddEmployeePage]-Asserted: profile shows the Employee Id from the form');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Save on a form that is expected to be rejected.
   * @returns {Promise<void>}
   */
  async clickSave(): Promise<void> {
    await this.saveButton.click();
    console.log('[AddEmployeePage]-Clicked Save');

    await expect(this.page).toHaveURL(/\/pim\/addEmployee/);
    console.log('[AddEmployeePage]-Asserted: still on Add Employee');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the profile shows the uploaded photo byte for byte.
   * @param {string} filePath - The uploaded file
   * @returns {Promise<void>}
   */
  async assertProfilePhotoMatches(filePath: string): Promise<void> {
    await expect(this.profilePhoto).toHaveAttribute('src', /\/pim\/viewPhoto\/empNumber\/\d+/);
    console.log('[AddEmployeePage]-Asserted: profile photo is served for the employee');

    const source = (await this.profilePhoto.getAttribute('src')) ?? '';
    const stored = await (await this.page.request.get(source)).body();
    expect(stored.equals(readFileSync(filePath))).toBe(true);
    console.log('[AddEmployeePage]-Asserted: served photo equals the uploaded file');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the First Name validation message.
   * @returns {Promise<void>}
   */
  async assertFirstNameRequired(): Promise<void> {
    await expect(this.firstNameError).toHaveText('Required');
    console.log('[AddEmployeePage]-Asserted: First Name is flagged Required');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the Last Name validation message.
   * @returns {Promise<void>}
   */
  async assertLastNameRequired(): Promise<void> {
    await expect(this.lastNameError).toHaveText('Required');
    console.log('[AddEmployeePage]-Asserted: Last Name is flagged Required');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the duplicate Employee Id message.
   * @returns {Promise<void>}
   */
  async assertEmployeeIdExists(): Promise<void> {
    await expect(this.employeeIdError).toHaveText('Employee Id already exists');
    console.log('[AddEmployeePage]-Asserted: duplicate Employee Id is reported');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the upload of an unsupported file type is rejected.
   * @returns {Promise<void>}
   */
  async assertFileTypeRejected(): Promise<void> {
    await expect(this.photoError).toHaveText('File type not allowed');
    console.log('[AddEmployeePage]-Asserted: file type error is shown');

    await this.page.waitForTimeout(3_000);
  }
}
