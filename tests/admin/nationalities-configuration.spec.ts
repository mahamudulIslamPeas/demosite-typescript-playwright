import { test } from '../fixtures/auth.fixture';
import { AdminListComponent } from '../pages/AdminListComponent';
import { AdminNavigationComponent } from '../pages/AdminNavigationComponent';
import { AdminRecordFormPage } from '../pages/AdminRecordFormPage';
import { CorporateBrandingPage } from '../pages/CorporateBrandingPage';
import { EmailConfigurationPage } from '../pages/EmailConfigurationPage';
import { deleteByName } from '../utils/adminData';
import { uniqueSuffix } from '../utils/data';

test.describe('Admin > Nationalities and Configuration', { tag: ['@admin', '@regression'] }, () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    const navigation = new AdminNavigationComponent(authenticatedPage);
    await navigation.gotoDashboard();
    await navigation.openAdminFromSidebar();
  });

  test(
    'Case:admin-V16 [TC-ADMIN-019] View Nationalities list',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);

      await navigation.openTopLink('Nationalities');

      await list.assertListLoaded('Nationalities', ['Nationality']);
    },
  );

  test(
    'Case:admin-V17 [TC-ADMIN-020] Add a new Nationality',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      const form = new AdminRecordFormPage(authenticatedPage);
      // The list is sorted and paged, so the name is chosen to land on the first page.
      const name = `Aaa Auto ${uniqueSuffix()}`;

      try {
        await navigation.openTopLink('Nationalities');
        await list.clickAdd('Add Nationality');
        await form.fillField('Name', name);
        await form.saveSuccessfully();

        await list.assertRecordListed(name);
      } finally {
        await deleteByName(authenticatedPage, 'nationalities', name);
      }
    },
  );

  test(
    'Case:admin-V18 [TC-ADMIN-024] Email Configuration page loads',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const emailConfiguration = new EmailConfigurationPage(authenticatedPage);

      await navigation.openMenuItem('Configuration', 'Email Configuration');

      await emailConfiguration.assertFormLoaded();
      await emailConfiguration.revealSmtpSettings();
    },
  );

  test(
    'Case:admin-V19 [TC-ADMIN-025] Corporate Branding page loads',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const branding = new CorporateBrandingPage(authenticatedPage);

      await navigation.openTopLink('Corporate Branding');

      await branding.assertThemeOptionsLoaded();
    },
  );
});
