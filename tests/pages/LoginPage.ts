import { Page, expect } from '@playwright/test';

export class LoginPage {
  /** @description Username input of the sign-in form */
  private readonly usernameInput = this.page.getByPlaceholder('Username');

  /** @description Password input of the sign-in form */
  private readonly passwordInput = this.page.getByPlaceholder('Password');

  /** @description Button that submits the sign-in form */
  private readonly loginButton = this.page.getByRole('button', { name: 'Login' });

  /** @description Top bar heading shown after a successful login */
  private readonly dashboardHeading = this.page.getByRole('heading', { name: 'Dashboard' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the login page and asserts the form is ready.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/auth/login');
    console.log('[LoginPage]-Navigated to the login page');

    await expect(this.usernameInput).toBeVisible();
    console.log('[LoginPage]-Asserted: username input is visible');

    await expect(this.loginButton).toBeEnabled();
    console.log('[LoginPage]-Asserted: login button is enabled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Signs in with valid credentials and waits for the dashboard.
   * @param {string} username - Account username
   * @param {string} password - Account password
   * @returns {Promise<void>}
   */
  async loginWithValidCredentials(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    console.log('[LoginPage]-Filled username input');

    await expect(this.usernameInput).toHaveValue(username);
    console.log('[LoginPage]-Asserted: username input holds the entered value');

    await this.passwordInput.fill(password);
    console.log('[LoginPage]-Filled password input');

    await this.loginButton.click();
    console.log('[LoginPage]-Clicked login button');

    await this.page.waitForURL('**/dashboard/index');
    console.log('[LoginPage]-Reached the dashboard');

    await expect(this.dashboardHeading).toBeVisible();
    console.log('[LoginPage]-Asserted: dashboard heading is visible');

    await this.page.waitForTimeout(3_000);
  }
}
