import { EmployeeListPage } from '../pages/EmployeeListPage';
import { EmployeeProfilePage } from '../pages/EmployeeProfilePage';
import { EmployeeRecordsPage } from '../pages/EmployeeRecordsPage';
import { test } from '../fixtures/auth.fixture';
import { uniqueSuffix } from '../utils/data';
import { createEmployee } from '../utils/employeeApi';
import { createEmergencyContact, deleteEmployeesByName } from '../utils/pimApi';

test.describe('PIM > Employee profile details', { tag: ['@regression', '@pim'] }, () => {
  test(
    'Case:pim-V08 [TC-PIM-012] Edit employee Personal Details',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const employee = await createEmployee(authenticatedPage);
      try {
        const list = new EmployeeListPage(authenticatedPage);
        await list.goto();
        await list.searchByEmployeeId(employee.employeeId);
        await list.openRecord(employee.employeeId);

        const profile = new EmployeeProfilePage(authenticatedPage);
        await profile.openTab('Personal Details');
        await profile.selectNationality('Bangladeshi');
        await profile.save();
        await profile.reload();
        await profile.assertNationality('Bangladeshi');
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );

  test(
    'Case:pim-V09 [TC-PIM-013] Edit employee Contact Details',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const employee = await createEmployee(authenticatedPage);
      const email = `john.doe.${uniqueSuffix()}@example.com`;
      try {
        const profile = new EmployeeProfilePage(authenticatedPage);
        await profile.goto(employee.empNumber);
        await profile.openTab('Contact Details');
        await profile.fillWorkContact('+1-555-0100', email);
        await profile.save();
        await profile.reload();
        await profile.assertWorkContact('+1-555-0100', email);
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );

  test(
    'Case:pim-I05 [TC-PIM-014] Contact Details rejects an invalid email format',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const employee = await createEmployee(authenticatedPage);
      try {
        const profile = new EmployeeProfilePage(authenticatedPage);
        await profile.goto(employee.empNumber);
        await profile.openTab('Contact Details');
        await profile.fillWorkEmail('notanemail');
        await profile.saveAndAssertEmailFormatError();
        await profile.reload();
        await profile.assertWorkContact('', '');
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );

  test(
    'Case:pim-V10 [TC-PIM-015] Add an Emergency Contact',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const employee = await createEmployee(authenticatedPage);
      try {
        const profile = new EmployeeProfilePage(authenticatedPage);
        await profile.goto(employee.empNumber);
        await profile.openTab('Emergency Contacts');

        const records = new EmployeeRecordsPage(authenticatedPage);
        await records.openAddForm('Assigned Emergency Contacts', 'Save Emergency Contact');
        await records.fillField('Name', 'Jane Doe');
        await records.fillField('Relationship', 'Spouse');
        await records.fillField('Home Telephone', '555-1234');
        await records.save();
        await records.assertRow(['Jane Doe', 'Spouse', '555-1234']);
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );

  test(
    'Case:pim-V11 [TC-PIM-016] Delete an Emergency Contact',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const employee = await createEmployee(authenticatedPage);
      try {
        await createEmergencyContact(authenticatedPage, employee.empNumber, 'Jane Doe');
        const profile = new EmployeeProfilePage(authenticatedPage);
        await profile.goto(employee.empNumber);
        await profile.openTab('Emergency Contacts');

        const records = new EmployeeRecordsPage(authenticatedPage);
        await records.assertRow(['Jane Doe', 'Spouse']);
        await records.selectRow('Jane Doe');
        await records.deleteSelected('Jane Doe');
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );

  test(
    'Case:pim-V12 [TC-PIM-025] Add and view an employee Dependent',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const employee = await createEmployee(authenticatedPage);
      try {
        const profile = new EmployeeProfilePage(authenticatedPage);
        await profile.goto(employee.empNumber);
        await profile.openTab('Dependents');

        const records = new EmployeeRecordsPage(authenticatedPage);
        await records.openAddForm('Assigned Dependents', 'Add Dependent');
        await records.fillField('Name', 'Child One');
        await records.selectOption('Relationship', 'Child');
        await records.save();
        await records.assertRow(['Child One', 'Child']);
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );
});
