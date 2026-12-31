import { test } from '@playwright/test';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { LoginPage } from '../pages/LoginPage';
import { adminUsername } from '../utils/env';

test.describe('Auth > Forgot password', { tag: ['@regression', '@auth'] }, () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('Case:auth-V03 [TC-AUTH-015] Forgot password link is visible', { tag: ['@positive'] }, async () => {
    await loginPage.assertForgotPasswordLinkVisible();
  });

  test('Case:auth-V04 [TC-AUTH-016] Reset request with a valid username shows a confirmation', { tag: ['@positive'] }, async ({ page }) => {
    // Known defect: the demo answers "Reset password link was not sent due to an error" for a valid account.
    test.fail();
    const forgotPasswordPage = new ForgotPasswordPage(page);
    await loginPage.clickForgotPassword();
    await forgotPasswordPage.assertLoaded();
    await forgotPasswordPage.fillUsername(adminUsername);
    await forgotPasswordPage.clickResetPassword();

    await forgotPasswordPage.assertResetLinkSent();
  });

  test('Case:auth-I07 [TC-AUTH-017] Reset request with an empty username is rejected', { tag: ['@negative'] }, async ({ page }) => {
    const forgotPasswordPage = new ForgotPasswordPage(page);
    await loginPage.clickForgotPassword();
    await forgotPasswordPage.assertLoaded();
    await forgotPasswordPage.clickResetPassword();

    await forgotPasswordPage.assertUsernameRequired();
  });

  test('Case:auth-V05 [TC-AUTH-018] Cancel returns to the login page', { tag: ['@positive'] }, async ({ page }) => {
    const forgotPasswordPage = new ForgotPasswordPage(page);
    await loginPage.clickForgotPassword();
    await forgotPasswordPage.assertLoaded();
    await forgotPasswordPage.clickCancel();

    await loginPage.assertOnLoginPage();
  });
});
