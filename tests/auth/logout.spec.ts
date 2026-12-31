import { test } from '../fixtures/auth.fixture';
import { LoginPage } from '../pages/LoginPage';
import { UserMenuComponent } from '../pages/UserMenuComponent';

test.describe('Auth > Logout', { tag: ['@regression', '@auth'] }, () => {
  test('Case:auth-V06 [TC-AUTH-019] Successful logout', { tag: ['@smoke', '@positive'] }, async ({ authenticatedPage }) => {
    await new UserMenuComponent(authenticatedPage).logout();

    await new LoginPage(authenticatedPage).assertOnLoginPage();
  });

  test('Case:auth-E07 [TC-AUTH-020] Back button after logout does not restore the session', { tag: ['@edge', '@negative'] }, async ({ authenticatedPage }) => {
    const userMenu = new UserMenuComponent(authenticatedPage);
    await userMenu.logout();
    await userMenu.pressBrowserBack();

    await new LoginPage(authenticatedPage).assertOnLoginPage();
  });
});
