import { Page, expect } from '@playwright/test';
import { chooseOption, chooseSuggestion, inputGroup } from '../utils/oxd';

export class SystemUserFormPage {
  /** @description User Role drop-down group */
  private readonly userRoleGroup = inputGroup(this.page, 'User Role');

  /** @description Employee Name type-ahead group */
  private readonly employeeGroup = inputGroup(this.page, 'Employee Name');

  /** @description Status drop-down group */
  private readonly statusGroup = inputGroup(this.page, 'Status');

  /** @description Username field group */
  private readonly usernameGroup = inputGroup(this.page, 'Username');

  /** @description Password field group */
  private readonly passwordGroup = inputGroup(this.page, 'Password');

  /** @description Confirm Password field group */
  private readonly confirmPasswordGroup = inputGroup(this.page, 'Confirm Password');

  /** @description Save button of the user form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Toast message area */
  private readonly toast = this.page.locator('.oxd-toast');

  constructor(private readonly page: Page) {}

  /**
   * @description Picks the user role.
   * @param {'Admin' | 'ESS'} role - Role to choose
   * @returns {Promise<void>}
   */
  async selectUserRole(role: 'Admin' | 'ESS'): Promise<void> {
    await chooseOption(this.userRoleGroup, role);
    console.log(`[SystemUserFormPage]-Selected user role ${role}`);

    await expect(this.userRoleGroup.locator('.oxd-select-text-input')).toHaveText(role);
    console.log('[SystemUserFormPage]-Asserted: user role is selected');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Searches the employee type-ahead and picks the matching suggestion.
   * @param {string} firstName - Unique first name of the employee
   * @param {string} lastName - Last name of the employee
   * @returns {Promise<void>}
   */
  async selectEmployee(firstName: string, lastName: string): Promise<void> {
    await chooseSuggestion(this.employeeGroup, firstName);
    console.log(`[SystemUserFormPage]-Selected employee ${firstName}`);

    await expect(this.employeeGroup.getByRole('textbox')).toHaveValue(
      new RegExp(`^${firstName}\\s+${lastName}$`),
    );
    console.log('[SystemUserFormPage]-Asserted: employee name is filled in');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the account status.
   * @param {'Enabled' | 'Disabled'} status - Status to choose
   * @returns {Promise<void>}
   */
  async selectStatus(status: 'Enabled' | 'Disabled'): Promise<void> {
    await chooseOption(this.statusGroup, status);
    console.log(`[SystemUserFormPage]-Selected status ${status}`);

    await expect(this.statusGroup.locator('.oxd-select-text-input')).toHaveText(status);
    console.log('[SystemUserFormPage]-Asserted: status is selected');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills the username.
   * @param {string} username - Username to enter
   * @returns {Promise<void>}
   */
  async fillUsername(username: string): Promise<void> {
    await this.usernameGroup.getByRole('textbox').fill(username);
    console.log('[SystemUserFormPage]-Filled username');

    await expect(this.usernameGroup.getByRole('textbox')).toHaveValue(username);
    console.log('[SystemUserFormPage]-Asserted: username holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills the password field.
   * @param {string} password - Password to enter
   * @returns {Promise<void>}
   */
  async fillPassword(password: string): Promise<void> {
    await this.passwordGroup.locator('input').fill(password);
    console.log('[SystemUserFormPage]-Filled password');

    await expect(this.passwordGroup.locator('input')).toHaveValue(password);
    console.log('[SystemUserFormPage]-Asserted: password holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills the confirm password field.
   * @param {string} password - Confirmation to enter
   * @returns {Promise<void>}
   */
  async fillConfirmPassword(password: string): Promise<void> {
    await this.confirmPasswordGroup.locator('input').fill(password);
    console.log('[SystemUserFormPage]-Filled confirm password');

    await expect(this.confirmPasswordGroup.locator('input')).toHaveValue(password);
    console.log('[SystemUserFormPage]-Asserted: confirm password holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Save when validation is expected to keep the form open.
   * @returns {Promise<void>}
   */
  async clickSave(): Promise<void> {
    await this.saveButton.click();
    console.log('[SystemUserFormPage]-Clicked Save');

    await expect(this.page).toHaveURL(/admin\/saveSystemUser/);
    console.log('[SystemUserFormPage]-Asserted: still on the user form');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Saves a valid form and checks the success toast and redirect.
   * @param {'Successfully Saved' | 'Successfully Updated'} message - Expected toast text
   * @returns {Promise<void>}
   */
  async saveSuccessfully(message: 'Successfully Saved' | 'Successfully Updated'): Promise<void> {
    await this.saveButton.click();
    console.log('[SystemUserFormPage]-Clicked Save');

    await expect(this.toast).toContainText(message);
    console.log(`[SystemUserFormPage]-Asserted: toast says "${message}"`);

    await expect(this.page).toHaveURL(/admin\/viewSystemUsers/);
    console.log('[SystemUserFormPage]-Asserted: returned to the user list');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the validation message under a field.
   * @param {'User Role' | 'Employee Name' | 'Status' | 'Username' | 'Password' | 'Confirm Password'} field - Field label
   * @param {string} message - Expected validation text
   * @returns {Promise<void>}
   */
  async assertFieldError(
    field: 'User Role' | 'Employee Name' | 'Status' | 'Username' | 'Password' | 'Confirm Password',
    message: string,
  ): Promise<void> {
    await expect(inputGroup(this.page, field).locator('.oxd-input-field-error-message')).toHaveText(
      message,
    );
    console.log(`[SystemUserFormPage]-Asserted: ${field} shows "${message}"`);

    await this.page.waitForTimeout(3_000);
  }
}
