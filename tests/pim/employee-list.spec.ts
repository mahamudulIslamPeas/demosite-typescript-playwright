import { EmployeeListPage } from '../pages/EmployeeListPage';
import { test } from '../fixtures/auth.fixture';
import { createEmployee } from '../utils/employeeApi';
import { deleteEmployeesByName } from '../utils/pimApi';

test.describe('PIM > Employee List', { tag: ['@regression', '@pim'] }, () => {
  test(
    'Case:pim-V01 [TC-PIM-001] Employee List page loads with its table headers',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const list = new EmployeeListPage(authenticatedPage);
      await list.openFromSidebar();
      await list.assertColumnHeaders([
        'Id',
        'First (& Middle) Name',
        'Last Name',
        'Job Title',
        'Employment Status',
        'Sub Unit',
        'Supervisor',
        'Actions',
      ]);
    },
  );

  test(
    'Case:pim-V02 [TC-PIM-002] Search employee by name returns only matches',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const employee = await createEmployee(authenticatedPage);
      try {
        const list = new EmployeeListPage(authenticatedPage);
        await list.goto();
        await list.searchByName(employee.firstName);
        await list.assertSingleResult(employee.employeeId, employee.firstName, employee.lastName);
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );

  test(
    'Case:pim-V03 [TC-PIM-003] Search employee by Employee ID returns the exact match',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const employee = await createEmployee(authenticatedPage);
      try {
        const list = new EmployeeListPage(authenticatedPage);
        await list.goto();
        await list.searchByEmployeeId(employee.employeeId);
        await list.assertSingleResult(employee.employeeId, employee.firstName, employee.lastName);
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );

  test(
    'Case:pim-E01 [TC-PIM-004] Search for a non-existent name shows No Records Found',
    { tag: ['@edge'] },
    async ({ authenticatedPage }) => {
      const list = new EmployeeListPage(authenticatedPage);
      await list.goto();
      await list.searchByName('ZZZ_NonExistent_Name');
      await list.assertNoRecordsFound();
    },
  );

  test(
    'Case:pim-V04 [TC-PIM-005] Reset clears the search filters',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const employee = await createEmployee(authenticatedPage);
      try {
        const list = new EmployeeListPage(authenticatedPage);
        await list.goto();
        await list.searchByEmployeeId(employee.employeeId);
        await list.assertSingleResult(employee.employeeId, employee.firstName, employee.lastName);
        await list.resetFilters();
        await list.assertFiltersCleared();
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );

  test(
    'Case:pim-V05 [TC-PIM-022] Delete an employee record from the list',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const employee = await createEmployee(authenticatedPage);
      try {
        const list = new EmployeeListPage(authenticatedPage);
        await list.goto();
        await list.searchByEmployeeId(employee.employeeId);
        await list.selectRecord(employee.employeeId);
        await list.deleteSelected();
        await list.searchByEmployeeId(employee.employeeId);
        await list.assertNoRecordsFound();
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );
});
