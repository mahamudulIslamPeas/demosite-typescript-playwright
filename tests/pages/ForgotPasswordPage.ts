import { Page, expect } from '@playwright/test';

export class ForgotPasswordPage {
  /** @description Heading of the reset password request card */
  private readonly heading = this.page.getByRole('heading', { name: 'Reset Password' });

  /** @description Username input of the reset request form */
  private readonly usernameInput = this.page.getByPlaceholder('Username');

  /** @description Validation message under the username input */
  private readonly usernameError = this.page.locator('.oxd-input-field-error-message');

  /** @description Button that requests the reset link */
  private readonly resetButton = this.page.getByRole('button', { name: 'Reset Password' });

  /** @description Button that abandons the request and returns to login */
  private readonly cancelButton = this.page.getByRole('button', { name: 'Cancel' });

  /** @description Confirmation heading shown once the reset link has been sent */
  private readonly confirmationHeading = this.page.getByRole('heading', { name: 'Reset Password link sent successfully' });

  constructor(private readonly page: Page) {}

  /**
   * @description Asserts the reset request form is ready for input.
   * @returns {Promise<void>}
   */
  async assertLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
    console.log('[ForgotPasswordPage]-Asserted: reset password heading is visible');

    await expect(this.usernameInput).toBeVisible();
    console.log('[ForgotPasswordPage]-Asserted: username input is visible');

    await expect(this.resetButton).toBeEnabled();
    console.log('[ForgotPasswordPage]-Asserted: reset button is enabled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills the username the reset link is requested for.
   * @param {string} username - Account username
   * @returns {Promise<void>}
   */
  async fillUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
    console.log('[ForgotPasswordPage]-Filled username input');

    await expect(this.usernameInput).toHaveValue(username);
    console.log('[ForgotPasswordPage]-Asserted: username input holds the entered value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Submits the reset request.
   * @returns {Promise<void>}
   */
  async clickResetPassword(): Promise<void> {
    await this.resetButton.click();
    console.log('[ForgotPasswordPage]-Clicked reset password button');

    await expect(this.page).toHaveURL(/\/auth\/(requestPasswordResetCode|sendPasswordReset)/);
    console.log('[ForgotPasswordPage]-Asserted: URL stays within the password reset flow');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Abandons the reset request.
   * @returns {Promise<void>}
   */
  async clickCancel(): Promise<void> {
    await this.cancelButton.click();
    console.log('[ForgotPasswordPage]-Clicked cancel button');

    await expect(this.cancelButton).toBeHidden();
    console.log('[ForgotPasswordPage]-Asserted: reset form is closed');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the empty username was rejected.
   * @returns {Promise<void>}
   */
  async assertUsernameRequired(): Promise<void> {
    await expect(this.usernameError).toHaveText('Required');
    console.log('[ForgotPasswordPage]-Asserted: username field shows Required');

    await expect(this.page).toHaveURL(/\/auth\/requestPasswordResetCode/);
    console.log('[ForgotPasswordPage]-Asserted: still on the reset request page');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the user is told that the reset link was sent.
   * @returns {Promise<void>}
   */
  async assertResetLinkSent(): Promise<void> {
    await expect(this.confirmationHeading).toBeVisible();
    console.log('[ForgotPasswordPage]-Asserted: reset link confirmation is visible');

    await this.page.waitForTimeout(3_000);
  }
}
