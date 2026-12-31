import { PimReportPage } from '../pages/PimReportPage';
import { test } from '../fixtures/auth.fixture';
import { uniqueSuffix } from '../utils/data';
import { createEmployee } from '../utils/employeeApi';
import { deleteEmployeesByName, deleteReportsByName } from '../utils/pimApi';

test.describe('PIM > Reports', { tag: ['@regression', '@pim'] }, () => {
  test(
    'Case:pim-V18 [TC-PIM-020] Generate and run a PIM report',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const name = `AutoReport ${uniqueSuffix()}`;
      const employee = await createEmployee(authenticatedPage);
      try {
        const report = new PimReportPage(authenticatedPage);
        await report.openFromMenu();
        await report.openAddForm();
        await report.fillName(name);
        await report.addEmployeeCriterion(employee.fullName);
        await report.addDisplayField('Personal', 'Employee First Name');
        await report.saveSuccessfully();
        await report.run(name);
        await report.assertReportData('Employee First Name', employee.firstName);
      } finally {
        await deleteReportsByName(authenticatedPage, name);
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );

  test(
    'Case:pim-I06 [TC-PIM-021] PIM report without display fields is rejected',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const name = `AutoReport ${uniqueSuffix()}`;
      try {
        const report = new PimReportPage(authenticatedPage);
        await report.openFromMenu();
        await report.openAddForm();
        await report.fillName(name);
        await report.saveAndAssertFieldRequired();
      } finally {
        await deleteReportsByName(authenticatedPage, name);
      }
    },
  );
});
