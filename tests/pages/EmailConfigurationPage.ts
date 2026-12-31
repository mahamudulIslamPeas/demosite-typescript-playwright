import { Page, expect } from '@playwright/test';
import { inputGroup } from '../utils/oxd';

export class EmailConfigurationPage {
  /** @description Sender address field */
  private readonly mailSentAsInput = inputGroup(this.page, 'Mail Sent As').getByRole('textbox');

  /** @description SMTP option label of the sending method radios */
  private readonly smtpOption = this.page.getByText('SMTP', { exact: true });

  /** @description SMTP radio button */
  private readonly smtpRadio = this.page.locator('input[type="radio"][value="smtp"]');

  /** @description Save button of the configuration form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  constructor(private readonly page: Page) {}

  /**
   * @description Asserts the configuration form and its sending methods are present.
   * @returns {Promise<void>}
   */
  async assertFormLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/admin\/listMailConfiguration/);
    console.log('[EmailConfigurationPage]-Asserted: on Email Configuration');

    await expect(this.mailSentAsInput).toBeVisible();
    console.log('[EmailConfigurationPage]-Asserted: Mail Sent As field is visible');

    for (const method of ['SECURE SMTP', 'SMTP', 'Sendmail']) {
      await expect(this.page.getByText(method, { exact: true })).toBeVisible();
      console.log(`[EmailConfigurationPage]-Asserted: ${method} sending method is offered`);
    }

    await expect(this.saveButton).toBeEnabled();
    console.log('[EmailConfigurationPage]-Asserted: Save button is enabled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Selects SMTP without saving and asserts the SMTP settings appear.
   * @returns {Promise<void>}
   */
  async revealSmtpSettings(): Promise<void> {
    await this.smtpOption.click();
    console.log('[EmailConfigurationPage]-Selected the SMTP sending method');

    await expect(this.smtpRadio).toBeChecked();
    console.log('[EmailConfigurationPage]-Asserted: SMTP is selected');

    for (const field of ['SMTP Host', 'SMTP Port']) {
      await expect(inputGroup(this.page, field).getByRole('textbox')).toBeVisible();
      console.log(`[EmailConfigurationPage]-Asserted: ${field} field is visible`);
    }

    await this.page.waitForTimeout(3_000);
  }
}
