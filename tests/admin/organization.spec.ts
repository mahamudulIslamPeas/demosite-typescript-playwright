import { test } from '../fixtures/auth.fixture';
import { AdminListComponent } from '../pages/AdminListComponent';
import { AdminNavigationComponent } from '../pages/AdminNavigationComponent';
import { AdminRecordFormPage } from '../pages/AdminRecordFormPage';
import { LocationsPage } from '../pages/LocationsPage';
import { OrganizationInfoPage } from '../pages/OrganizationInfoPage';
import { deleteByName } from '../utils/adminData';
import { withRestoredOrganizationName } from '../utils/adminOrganization';
import { uniqueSuffix } from '../utils/data';

test.describe('Admin > Organization', { tag: ['@admin', '@regression'] }, () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    const navigation = new AdminNavigationComponent(authenticatedPage);
    await navigation.gotoDashboard();
    await navigation.openAdminFromSidebar();
  });

  test(
    'Case:admin-V12 [TC-ADMIN-015] View Organization General Information',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const organization = new OrganizationInfoPage(authenticatedPage);

      await navigation.openMenuItem('Organization', 'General Information');

      await organization.assertFormLoaded();
    },
  );

  test(
    'Case:admin-V13 [TC-ADMIN-016] Edit Organization Name',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const organization = new OrganizationInfoPage(authenticatedPage);

      await withRestoredOrganizationName(authenticatedPage, uniqueSuffix(), async (newName) => {
        await navigation.openMenuItem('Organization', 'General Information');
        await organization.enableEditing();
        await organization.saveName(newName);

        await organization.assertNamePersisted(newName);
      });
    },
  );

  test(
    'Case:admin-V14 [TC-ADMIN-017] View Locations list',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);

      await navigation.openMenuItem('Organization', 'Locations');

      await list.assertListLoaded('Locations', ['Name', 'City', 'Country', 'Phone']);
    },
  );

  test(
    'Case:admin-V15 [TC-ADMIN-018] Add a new Location',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      const form = new AdminRecordFormPage(authenticatedPage);
      const locations = new LocationsPage(authenticatedPage);
      const name = `Auto Location ${uniqueSuffix()}`;

      try {
        await navigation.openMenuItem('Organization', 'Locations');
        await list.clickAdd('Add Location');
        await form.fillField('Name', name);
        await form.selectField('Country', 'Canada');
        await form.fillField('City', 'Ottawa');
        await form.saveSuccessfully();

        await locations.assertLocationListed(name, 'Ottawa', 'Canada');
      } finally {
        await deleteByName(authenticatedPage, 'locations', name);
      }
    },
  );
});
