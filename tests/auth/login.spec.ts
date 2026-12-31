import { test } from '@playwright/test';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { uniqueSuffix } from '../utils/data';
import { adminPassword, adminUsername } from '../utils/env';

const INVALID_CREDENTIALS = 'Invalid credentials';

test.describe('Auth > Login', { tag: ['@regression', '@auth'] }, () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('Case:auth-V01 [TC-AUTH-001] Successful login with valid Admin credentials', { tag: ['@smoke', '@positive'] }, async ({ page }) => {
    await loginPage.loginWithValidCredentials(adminUsername, adminPassword);

    await new DashboardPage(page).assertUserProfileShown();
  });

  test('Case:auth-V02 [TC-AUTH-002] Login redirects to Dashboard on success', { tag: ['@positive'] }, async ({ page }) => {
    await loginPage.loginWithValidCredentials(adminUsername, adminPassword);

    await new DashboardPage(page).assertLoaded();
  });

  test('Case:auth-I01 [TC-AUTH-003] Login fails with incorrect password', { tag: ['@negative'] }, async () => {
    await loginPage.fillUsername(adminUsername);
    await loginPage.fillPassword('wrongpassword');
    await loginPage.clickLogin();

    await loginPage.assertLoginRejected(INVALID_CREDENTIALS);
  });

  test('Case:auth-I02 [TC-AUTH-004] Login fails with incorrect username', { tag: ['@negative'] }, async () => {
    await loginPage.fillUsername(`nonexistent_user_${uniqueSuffix()}`);
    await loginPage.fillPassword(adminPassword);
    await loginPage.clickLogin();

    await loginPage.assertLoginRejected(INVALID_CREDENTIALS);
  });

  test('Case:auth-I03 [TC-AUTH-005] Login fails with both fields empty', { tag: ['@negative'] }, async () => {
    await loginPage.clickLogin();

    await loginPage.assertUsernameRequired();
    await loginPage.assertPasswordRequired();
    await loginPage.assertOnLoginPage();
  });

  test('Case:auth-I04 [TC-AUTH-006] Login fails with empty username only', { tag: ['@negative'] }, async () => {
    await loginPage.fillPassword(adminPassword);
    await loginPage.clickLogin();

    await loginPage.assertUsernameRequired();
    await loginPage.assertNoPasswordError();
    await loginPage.assertOnLoginPage();
  });

  test('Case:auth-I05 [TC-AUTH-007] Login fails with empty password only', { tag: ['@negative'] }, async () => {
    await loginPage.fillUsername(adminUsername);
    await loginPage.clickLogin();

    await loginPage.assertPasswordRequired();
    await loginPage.assertNoUsernameError();
    await loginPage.assertOnLoginPage();
  });

  test('Case:auth-E01 [TC-AUTH-008] Password field masks characters', { tag: ['@edge'] }, async () => {
    await loginPage.typePassword('secret-characters');

    await loginPage.assertPasswordMasked();
  });

  test('Case:auth-I06 [TC-AUTH-009] Error message does not reveal whether the username exists', { tag: ['@negative'] }, async () => {
    await loginPage.fillUsername(adminUsername);
    await loginPage.fillPassword('wrongpassword');
    await loginPage.clickLogin();
    await loginPage.assertLoginRejected(INVALID_CREDENTIALS);

    await loginPage.goto();
    await loginPage.fillUsername(`nonexistent_user_${uniqueSuffix()}`);
    await loginPage.fillPassword('wrongpassword');
    await loginPage.clickLogin();
    await loginPage.assertLoginRejected(INVALID_CREDENTIALS);
  });

  test('Case:auth-E02 [TC-AUTH-010] Username with leading and trailing spaces is not trimmed and is rejected', { tag: ['@edge'] }, async () => {
    await loginPage.fillUsername(`  ${adminUsername}  `);
    await loginPage.fillPassword(adminPassword);
    await loginPage.clickLogin();

    await loginPage.assertLoginRejected(INVALID_CREDENTIALS);
  });

  test('Case:auth-E03 [TC-AUTH-011] Uppercase username is accepted because usernames are case-insensitive', { tag: ['@edge'] }, async ({ page }) => {
    await loginPage.loginWithValidCredentials(adminUsername.toUpperCase(), adminPassword);

    await new DashboardPage(page).assertLoaded();
  });

  test('Case:auth-E04 [TC-AUTH-012] SQL injection string in username is rejected', { tag: ['@edge', '@negative'] }, async () => {
    await loginPage.fillUsername("' OR '1'='1");
    await loginPage.fillPassword('anything');
    await loginPage.clickLogin();

    await loginPage.assertLoginRejected(INVALID_CREDENTIALS);
    await loginPage.assertNoServerErrorExposed();
  });

  test('Case:auth-E05 [TC-AUTH-013] XSS payload in username is not executed', { tag: ['@edge', '@negative'] }, async () => {
    await loginPage.fillUsername("<script>alert('xss')</script>");
    await loginPage.fillPassword('anything');
    await loginPage.clickLoginExpectingNoScript();

    await loginPage.assertLoginRejected(INVALID_CREDENTIALS);
  });

  test('Case:auth-E06 [TC-AUTH-014] 300-character username is handled gracefully', { tag: ['@edge', '@negative'] }, async () => {
    await loginPage.fillUsername('a'.repeat(300));
    await loginPage.fillPassword(adminPassword);
    await loginPage.clickLogin();

    await loginPage.assertLoginRejected(INVALID_CREDENTIALS);
    await loginPage.assertNoServerErrorExposed();
    await loginPage.assertOnLoginPage();
  });
});
