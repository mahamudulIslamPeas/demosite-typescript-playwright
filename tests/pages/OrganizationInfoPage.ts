import { Page, expect } from '@playwright/test';
import { inputGroup } from '../utils/oxd';

export class OrganizationInfoPage {
  /** @description General Information heading */
  private readonly heading = this.page.getByRole('heading', { name: 'General Information' });

  /** @description Toggle that switches the form into edit mode */
  private readonly editSwitch = this.page.locator('.oxd-switch-input');

  /** @description Organization Name field */
  private readonly nameInput = inputGroup(this.page, 'Organization Name').getByRole('textbox');

  /** @description Save button, shown in edit mode */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Toast message area */
  private readonly toast = this.page.locator('.oxd-toast');

  constructor(private readonly page: Page) {}

  /**
   * @description Asserts the form shows the organization detail fields, read-only.
   * @returns {Promise<void>}
   */
  async assertFormLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
    console.log('[OrganizationInfoPage]-Asserted: heading is visible');

    await expect(this.nameInput).not.toHaveValue('');
    console.log('[OrganizationInfoPage]-Asserted: organization data has loaded');

    const fields = ['Organization Name', 'Tax ID', 'Phone', 'Fax', 'Email', 'Address Street 1'];
    for (const field of fields) {
      const input = inputGroup(this.page, field).getByRole('textbox');
      await expect(input).toBeVisible();
      console.log(`[OrganizationInfoPage]-Asserted: ${field} field is visible`);

      await expect(input).toBeDisabled();
      console.log(`[OrganizationInfoPage]-Asserted: ${field} field is read-only`);
    }

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Turns on edit mode.
   * @returns {Promise<void>}
   */
  async enableEditing(): Promise<void> {
    await expect(this.nameInput).not.toHaveValue('');
    console.log('[OrganizationInfoPage]-Asserted: organization data has loaded');

    await this.editSwitch.click();
    console.log('[OrganizationInfoPage]-Clicked the Edit switch');

    await expect(this.nameInput).toBeEnabled();
    console.log('[OrganizationInfoPage]-Asserted: name field is editable');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Replaces the organization name and saves.
   * @param {string} name - New organization name
   * @returns {Promise<void>}
   */
  async saveName(name: string): Promise<void> {
    await this.nameInput.fill(name);
    console.log('[OrganizationInfoPage]-Filled the organization name');

    await expect(this.nameInput).toHaveValue(name);
    console.log('[OrganizationInfoPage]-Asserted: name field holds the new value');

    await this.saveButton.click();
    console.log('[OrganizationInfoPage]-Clicked Save');

    await expect(this.toast).toContainText('Successfully Updated');
    console.log('[OrganizationInfoPage]-Asserted: update success toast is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Reloads the page and asserts the saved name came back from the server.
   * @param {string} name - Expected organization name
   * @returns {Promise<void>}
   */
  async assertNamePersisted(name: string): Promise<void> {
    await this.page.reload();
    console.log('[OrganizationInfoPage]-Reloaded the page');

    await expect(this.nameInput).toHaveValue(name);
    console.log(`[OrganizationInfoPage]-Asserted: name is still "${name}"`);

    await this.page.waitForTimeout(3_000);
  }
}
