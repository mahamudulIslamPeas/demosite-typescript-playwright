import { test } from '../fixtures/recPerf.fixture';
import { RecPerfTableComponent } from '../pages/RecPerfTableComponent';
import { ReviewFormPage } from '../pages/ReviewFormPage';
import { ReviewListPage } from '../pages/ReviewListPage';
import { currentYearDate } from '../utils/recPerfDate';
import type { RecPerfSandbox } from '../utils/recPerfSandbox';

async function seedReviewee(sandbox: RecPerfSandbox, jobTitleId: number, supervisor: number) {
  const employee = await sandbox.employee();
  await sandbox.assignJobTitle(employee.empNumber, jobTitleId);
  await sandbox.assignSupervisor(employee.empNumber, supervisor);
  return employee;
}

test.describe('Performance > Reviews', { tag: ['@regression', '@performance'] }, () => {
  test(
    'Case:performance-V03 [TC-PERF-005] Create a performance review',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      // The Employee Reviews list only holds reviews the logged-in user supervises.
      const admin = await sandbox.currentEmployee();
      const jobTitle = await sandbox.jobTitle();
      await sandbox.kpi(jobTitle.id);
      const employee = await seedReviewee(sandbox, jobTitle.id, admin.empNumber);
      const list = new ReviewListPage(authenticatedPage);
      const form = new ReviewFormPage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await list.gotoManageReviews();
      await list.openAddForm();
      await form.selectEmployee(employee.firstName, employee.fullName);
      await form.selectSupervisor(admin.firstName);
      await form.fillDates(currentYearDate(2, 1), currentYearDate(3, 31), currentYearDate(4, 30));
      await form.save();

      await list.gotoManageReviews();
      await table.filterBySuggestion('Employee Name', employee.firstName, employee.fullName);
      await table.search();
      await table.assertRow(employee.lastName, [jobTitle.name, 'Inactive']);

      // A saved review reaches Employee Reviews only once it has been activated.
      await table.editRow(employee.lastName);
      await form.activate();
      await form.assertActivated();

      await list.gotoEmployeeReviews();
      await table.filterBySuggestion('Employee Name', employee.firstName, employee.fullName);
      await table.search();
      await table.assertRow(employee.firstName, [jobTitle.name, 'Activated']);
    },
  );

  test(
    'Case:performance-I02 [TC-PERF-006] Activating a review without an employee is rejected',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const list = new ReviewListPage(authenticatedPage);
      const form = new ReviewFormPage(authenticatedPage);

      await list.gotoManageReviews();
      await list.openAddForm();
      await form.fillDates(currentYearDate(2, 1), currentYearDate(3, 31), currentYearDate(4, 30));
      await form.activate();

      await form.assertEmployeeRequired();
    },
  );

  test(
    'Case:performance-V04 [TC-PERF-007] Search performance reviews by employee',
    { tag: ['@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const supervisor = await sandbox.employee();
      const jobTitle = await sandbox.jobTitle();
      const wanted = await seedReviewee(sandbox, jobTitle.id, supervisor.empNumber);
      const other = await seedReviewee(sandbox, jobTitle.id, supervisor.empNumber);
      await sandbox.review(wanted.empNumber, supervisor.empNumber);
      await sandbox.review(other.empNumber, supervisor.empNumber);
      const list = new ReviewListPage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await list.gotoManageReviews();
      await table.filterBySuggestion('Employee Name', wanted.firstName, wanted.fullName);
      await table.search();

      await table.assertEveryRowContains(wanted.firstName);
      await table.assertNoRow(other.firstName);
    },
  );
});
