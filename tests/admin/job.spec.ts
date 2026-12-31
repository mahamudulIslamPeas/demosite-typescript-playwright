import { test } from '../fixtures/auth.fixture';
import { AdminListComponent } from '../pages/AdminListComponent';
import { AdminNavigationComponent } from '../pages/AdminNavigationComponent';
import { AdminRecordFormPage } from '../pages/AdminRecordFormPage';
import { createJobTitle, deleteJobTitle } from '../utils/adminData';
import { uniqueSuffix } from '../utils/data';

test.describe('Admin > Job', { tag: ['@admin', '@regression'] }, () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    const navigation = new AdminNavigationComponent(authenticatedPage);
    await navigation.gotoDashboard();
    await navigation.openAdminFromSidebar();
  });

  test(
    'Case:admin-V06 [TC-ADMIN-011] View Job Titles list',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);

      await navigation.openMenuItem('Job', 'Job Titles');

      await list.assertListLoaded('Job Titles', ['Job Titles', 'Job Description']);
    },
  );

  test(
    'Case:admin-V07 [TC-ADMIN-012] Add a new Job Title',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      const form = new AdminRecordFormPage(authenticatedPage);
      const title = `QA Engineer ${uniqueSuffix()}`;

      try {
        await navigation.openMenuItem('Job', 'Job Titles');
        await list.clickAdd('Add Job Title');
        await form.fillField('Job Title', title);
        await form.fillField('Job Description', 'Created by an automated test');
        await form.saveSuccessfully();

        await list.assertRecordListed(title);
      } finally {
        await deleteJobTitle(authenticatedPage, title);
      }
    },
  );

  test(
    'Case:admin-I05 [TC-ADMIN-013] Add Job Title with blank name is rejected',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      const form = new AdminRecordFormPage(authenticatedPage);
      await navigation.openMenuItem('Job', 'Job Titles');
      await list.clickAdd('Add Job Title');

      await form.saveExpectingRequired('Job Title');
    },
  );

  test(
    'Case:admin-V08 [TC-ADMIN-014] Delete a Job Title',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      const title = `QA Delete ${uniqueSuffix()}`;
      await createJobTitle(authenticatedPage, title);

      try {
        await navigation.openMenuItem('Job', 'Job Titles');
        await list.selectRecord(title);
        await list.clickDeleteSelected();
        await list.confirmDelete();

        await list.assertRecordRemovedAfterReload(title);
      } finally {
        await deleteJobTitle(authenticatedPage, title);
      }
    },
  );

  test(
    'Case:admin-V09 [TC-ADMIN-021] View Pay Grades',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);

      await navigation.openMenuItem('Job', 'Pay Grades');

      await list.assertListLoaded('Pay Grades', ['Name', 'Currency']);
    },
  );

  test(
    'Case:admin-V10 [TC-ADMIN-022] View Employment Status types',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);

      await navigation.openMenuItem('Job', 'Employment Status');

      await list.assertListLoaded('Employment Status', ['Employment Status']);
    },
  );

  test(
    'Case:admin-V11 [TC-ADMIN-023] View Work Shifts',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);

      await navigation.openMenuItem('Job', 'Work Shifts');

      await list.assertListLoaded('Work Shifts', ['Name', 'From', 'To', 'Hours Per Day']);
    },
  );
});
