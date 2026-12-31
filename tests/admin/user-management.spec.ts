import { test } from '../fixtures/auth.fixture';
import { AdminListComponent } from '../pages/AdminListComponent';
import { AdminNavigationComponent } from '../pages/AdminNavigationComponent';
import { SystemUserFormPage } from '../pages/SystemUserFormPage';
import { SystemUsersPage } from '../pages/SystemUsersPage';
import { createSystemUser, deleteSystemUser } from '../utils/adminData';
import { uniqueSuffix } from '../utils/data';
import { createEmployee, deleteEmployee } from '../utils/employeeApi';

const PASSWORD = 'Test@1234';

test.describe('Admin > User Management', { tag: ['@admin', '@regression'] }, () => {
  test(
    'Case:admin-V01 [TC-ADMIN-001] Admin module loads and displays System Users list',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new AdminNavigationComponent(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      await navigation.gotoDashboard();

      await navigation.openAdminFromSidebar();

      await list.assertListLoaded('System Users', ['Username', 'User Role', 'Employee Name', 'Status']);
    },
  );

  test(
    'Case:admin-V02 [TC-ADMIN-002] Add a new System User with valid data',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const usersPage = new SystemUsersPage(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      const form = new SystemUserFormPage(authenticatedPage);
      const username = `testuser_01_${uniqueSuffix()}`;
      const employee = await createEmployee(authenticatedPage);

      try {
        await usersPage.goto();
        await list.clickAdd('Add User');
        await form.selectUserRole('Admin');
        await form.selectEmployee(employee.firstName, employee.lastName);
        await form.selectStatus('Enabled');
        await form.fillUsername(username);
        await form.fillPassword(PASSWORD);
        await form.fillConfirmPassword(PASSWORD);
        await form.saveSuccessfully('Successfully Saved');

        await usersPage.searchByUsername(username);
        await usersPage.assertOnlyMatch(username);
        await usersPage.assertUser(username, 'Admin', employee.fullName, 'Enabled');
      } finally {
        await deleteSystemUser(authenticatedPage, username);
        await deleteEmployee(authenticatedPage, employee.empNumber);
      }
    },
  );

  test(
    'Case:admin-I01 [TC-ADMIN-003] Add System User fails with duplicate username',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const usersPage = new SystemUsersPage(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      const form = new SystemUserFormPage(authenticatedPage);
      const employee = await createEmployee(authenticatedPage);
      const otherEmployee = await createEmployee(authenticatedPage);
      let existing = '';

      try {
        existing = await createSystemUser(authenticatedPage, otherEmployee.empNumber);
        await usersPage.goto();
        await list.clickAdd('Add User');
        await form.fillUsername(existing);
        await form.selectUserRole('ESS');
        await form.selectEmployee(employee.firstName, employee.lastName);
        await form.selectStatus('Enabled');
        await form.fillPassword(PASSWORD);
        await form.fillConfirmPassword(PASSWORD);
        await form.clickSave();

        await form.assertFieldError('Username', 'Already exists');
      } finally {
        if (existing) await deleteSystemUser(authenticatedPage, existing);
        await deleteEmployee(authenticatedPage, employee.empNumber);
        await deleteEmployee(authenticatedPage, otherEmployee.empNumber);
      }
    },
  );

  test(
    'Case:admin-I02 [TC-ADMIN-004] Add System User fails with blank required fields',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const usersPage = new SystemUsersPage(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      const form = new SystemUserFormPage(authenticatedPage);
      await usersPage.goto();
      await list.clickAdd('Add User');

      await form.clickSave();

      await form.assertFieldError('User Role', 'Required');
      await form.assertFieldError('Employee Name', 'Required');
      await form.assertFieldError('Status', 'Required');
      await form.assertFieldError('Username', 'Required');
      await form.assertFieldError('Password', 'Required');
      // The app words the blank confirmation as a mismatch rather than "Required".
      await form.assertFieldError('Confirm Password', 'Passwords do not match');
    },
  );

  test(
    'Case:admin-I03 [TC-ADMIN-005] Add System User with mismatched passwords is rejected',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const usersPage = new SystemUsersPage(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      const form = new SystemUserFormPage(authenticatedPage);
      await usersPage.goto();
      await list.clickAdd('Add User');
      await form.fillPassword(PASSWORD);
      await form.fillConfirmPassword('Test@9999');

      await form.clickSave();

      await form.assertFieldError('Confirm Password', 'Passwords do not match');
    },
  );

  test(
    'Case:admin-I04 [TC-ADMIN-006] Add System User with a weak password is rejected',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const usersPage = new SystemUsersPage(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      const form = new SystemUserFormPage(authenticatedPage);
      await usersPage.goto();
      await list.clickAdd('Add User');
      await form.fillPassword('123');

      await form.clickSave();

      await form.assertFieldError('Password', 'Should have at least 7 characters');
    },
  );

  test(
    'Case:admin-V03 [TC-ADMIN-007] Edit an existing System User',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const usersPage = new SystemUsersPage(authenticatedPage);
      const form = new SystemUserFormPage(authenticatedPage);
      const employee = await createEmployee(authenticatedPage);
      let username = '';

      try {
        username = await createSystemUser(authenticatedPage, employee.empNumber);
        await usersPage.goto();
        await usersPage.searchByUsername(username);
        await usersPage.clickEdit(username);
        await form.selectStatus('Disabled');
        await form.saveSuccessfully('Successfully Updated');

        await usersPage.searchByUsername(username);
        await usersPage.assertUser(username, 'ESS', employee.fullName, 'Disabled');
      } finally {
        if (username) await deleteSystemUser(authenticatedPage, username);
        await deleteEmployee(authenticatedPage, employee.empNumber);
      }
    },
  );

  test(
    'Case:admin-V04 [TC-ADMIN-008] Delete a System User',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const usersPage = new SystemUsersPage(authenticatedPage);
      const list = new AdminListComponent(authenticatedPage);
      const employee = await createEmployee(authenticatedPage);
      let username = '';

      try {
        username = await createSystemUser(authenticatedPage, employee.empNumber);
        await usersPage.goto();
        await usersPage.searchByUsername(username);
        await list.selectRecord(username);
        await list.clickDeleteSelected();
        await list.confirmDelete();

        await usersPage.searchByUsername(username);
        await usersPage.assertNoRecordsFound();
      } finally {
        if (username) await deleteSystemUser(authenticatedPage, username);
        await deleteEmployee(authenticatedPage, employee.empNumber);
      }
    },
  );

  test(
    'Case:admin-V05 [TC-ADMIN-009] Search users by username',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const usersPage = new SystemUsersPage(authenticatedPage);
      const employee = await createEmployee(authenticatedPage);
      let username = '';

      try {
        username = await createSystemUser(authenticatedPage, employee.empNumber);
        await usersPage.goto();

        await usersPage.searchByUsername(username);

        await usersPage.assertOnlyMatch(username);
      } finally {
        if (username) await deleteSystemUser(authenticatedPage, username);
        await deleteEmployee(authenticatedPage, employee.empNumber);
      }
    },
  );

  test(
    'Case:admin-E01 [TC-ADMIN-010] Search for a non-existent username returns no results',
    { tag: ['@edge'] },
    async ({ authenticatedPage }) => {
      const usersPage = new SystemUsersPage(authenticatedPage);
      await usersPage.goto();

      await usersPage.searchByUsername('zzz_nonexistent');

      await usersPage.assertNoRecordsFound();
    },
  );
});
