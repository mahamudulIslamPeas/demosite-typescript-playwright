import { Page, expect } from '@playwright/test';
import { inputGroup } from '../utils/oxd';

export class LoginPage {
  /** @description Username input of the sign-in form */
  private readonly usernameInput = this.page.getByPlaceholder('Username');

  /** @description Password input of the sign-in form */
  private readonly passwordInput = this.page.getByPlaceholder('Password');

  /** @description Button that submits the sign-in form */
  private readonly loginButton = this.page.getByRole('button', { name: 'Login' });

  /** @description Top bar heading shown after a successful login */
  private readonly dashboardHeading = this.page.getByRole('heading', { name: 'Dashboard' });

  /** @description "Forgot your password?" clickable paragraph under the login button */
  private readonly forgotPasswordLink = this.page.getByText('Forgot your password?', { exact: true });

  /** @description Error banner shown above the form when credentials are rejected */
  private readonly errorAlert = this.page.getByRole('alert');

  /** @description Validation message under the username input */
  private readonly usernameError = inputGroup(this.page, 'Username').locator('.oxd-input-field-error-message');

  /** @description Validation message under the password input */
  private readonly passwordError = inputGroup(this.page, 'Password').locator('.oxd-input-field-error-message');

  /** @description Script elements carrying the XSS probe text, which would mean the input was rendered as markup */
  private readonly injectedScript = this.page.locator('script', { hasText: "alert('xss')" });

  /** @description Whole page body, used to check that no server error details are printed */
  private readonly pageBody = this.page.locator('body');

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

  /**
   * @description Fills the username input.
   * @param {string} username - Text to enter
   * @returns {Promise<void>}
   */
  async fillUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
    console.log('[LoginPage]-Filled username input');

    await expect(this.usernameInput).toHaveValue(username);
    console.log('[LoginPage]-Asserted: username input holds the entered value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills the password input.
   * @param {string} password - Text to enter
   * @returns {Promise<void>}
   */
  async fillPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
    console.log('[LoginPage]-Filled password input');

    await expect(this.passwordInput).toHaveValue(password);
    console.log('[LoginPage]-Asserted: password input holds the entered value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Focuses the password input and types into it key by key.
   * @param {string} text - Characters to type
   * @returns {Promise<void>}
   */
  async typePassword(text: string): Promise<void> {
    await this.passwordInput.click();
    console.log('[LoginPage]-Clicked password input');

    await this.passwordInput.pressSequentially(text);
    console.log('[LoginPage]-Typed into password input');

    await expect(this.passwordInput).toHaveValue(text);
    console.log('[LoginPage]-Asserted: password input holds the typed characters');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Login and waits until the form is submitted or validated.
   * @returns {Promise<void>}
   */
  async clickLogin(): Promise<void> {
    await this.loginButton.click();
    console.log('[LoginPage]-Clicked login button');

    await expect(this.loginButton).toBeVisible();
    console.log('[LoginPage]-Asserted: login button is still on screen');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Login and checks that nothing in the submitted text runs as script.
   * @returns {Promise<void>}
   */
  async clickLoginExpectingNoScript(): Promise<void> {
    const dialogs: string[] = [];
    this.page.on('dialog', async (dialog) => {
      dialogs.push(dialog.message());
      await dialog.dismiss();
    });

    await this.loginButton.click();
    console.log('[LoginPage]-Clicked login button');

    await expect(this.errorAlert).toBeVisible();
    console.log('[LoginPage]-Asserted: the server answered with an error banner');

    await expect(this.injectedScript).toHaveCount(0);
    console.log('[LoginPage]-Asserted: no script element was injected');

    expect(dialogs, 'no JavaScript dialog opened').toEqual([]);
    console.log('[LoginPage]-Asserted: no JavaScript dialog opened');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the password reset page from the login form.
   * @returns {Promise<void>}
   */
  async clickForgotPassword(): Promise<void> {
    await this.forgotPasswordLink.click();
    console.log('[LoginPage]-Clicked forgot password link');

    await expect(this.page).toHaveURL(/\/auth\/requestPasswordResetCode/);
    console.log('[LoginPage]-Asserted: URL is the password reset page');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the forgot password link is offered on the login page.
   * @returns {Promise<void>}
   */
  async assertForgotPasswordLinkVisible(): Promise<void> {
    await expect(this.forgotPasswordLink).toBeVisible();
    console.log('[LoginPage]-Asserted: forgot password link is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the browser is on the login page with a usable, signed-out form.
   * @returns {Promise<void>}
   */
  async assertOnLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/auth\/login/);
    console.log('[LoginPage]-Asserted: URL is the login page');

    await expect(this.usernameInput).toBeVisible();
    console.log('[LoginPage]-Asserted: username input is visible');

    await expect(this.loginButton).toBeEnabled();
    console.log('[LoginPage]-Asserted: login button is enabled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the login was rejected with the given banner and no redirect happened.
   * @param {string} message - Exact banner text
   * @returns {Promise<void>}
   */
  async assertLoginRejected(message: string): Promise<void> {
    await expect(this.errorAlert).toHaveText(message);
    console.log(`[LoginPage]-Asserted: error banner reads "${message}"`);

    await expect(this.page).toHaveURL(/\/auth\/login/);
    console.log('[LoginPage]-Asserted: still on the login page');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the "Required" message under the username input.
   * @returns {Promise<void>}
   */
  async assertUsernameRequired(): Promise<void> {
    await expect(this.usernameError).toHaveText('Required');
    console.log('[LoginPage]-Asserted: username field shows Required');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the "Required" message under the password input.
   * @returns {Promise<void>}
   */
  async assertPasswordRequired(): Promise<void> {
    await expect(this.passwordError).toHaveText('Required');
    console.log('[LoginPage]-Asserted: password field shows Required');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the username input has no validation message.
   * @returns {Promise<void>}
   */
  async assertNoUsernameError(): Promise<void> {
    await expect(this.usernameError).toHaveCount(0);
    console.log('[LoginPage]-Asserted: username field has no validation message');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the password input has no validation message.
   * @returns {Promise<void>}
   */
  async assertNoPasswordError(): Promise<void> {
    await expect(this.passwordError).toHaveCount(0);
    console.log('[LoginPage]-Asserted: password field has no validation message');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the password input hides the typed characters.
   * @returns {Promise<void>}
   */
  async assertPasswordMasked(): Promise<void> {
    await expect(this.passwordInput).toHaveAttribute('type', 'password');
    console.log('[LoginPage]-Asserted: password input is of type password');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the page prints no database or PHP error details.
   * @returns {Promise<void>}
   */
  async assertNoServerErrorExposed(): Promise<void> {
    await expect(this.pageBody).not.toContainText(/SQLSTATE|SQL syntax|stack trace|Fatal error|Exception|Internal Server Error/i);
    console.log('[LoginPage]-Asserted: no server error details are shown');

    await this.page.waitForTimeout(3_000);
  }
}
