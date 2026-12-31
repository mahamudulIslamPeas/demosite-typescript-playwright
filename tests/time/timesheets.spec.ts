import { EmployeeTimesheetPage } from '../pages/EmployeeTimesheetPage';
import { TimesheetPage } from '../pages/TimesheetPage';
import { formatDate, localDate } from '../utils/leaveTimeDates';
import { Seeder, test } from '../utils/leaveTimeFixture';

const weekdayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Timesheets belong to the signed-in user, so every test logs time as its own throwaway employee.
async function prepareOwner(seed: Seeder) {
  const data = await seed.project();
  const employee = await seed.employee();
  const ess = await seed.essSession(employee.empNumber);
  seed.onCleanup(() => seed.removeTimesheetRows(ess, data));
  return { ...data, employee, ess, timesheet: new TimesheetPage(ess) };
}

test.describe('Time > Timesheets', { tag: ['@time', '@regression'] }, () => {
  test(
    'Case:time-V01 [TC-TIME-001] Time module loads and displays the current week timesheet',
    { tag: ['@smoke', '@positive'] },
    async ({ seed }) => {
      const employee = await seed.employee();
      const timesheet = new TimesheetPage(await seed.essSession(employee.empNumber));
      const sinceMonday = (localDate(0).getDay() + 6) % 7;

      await timesheet.openFromSidebar();

      await timesheet.assertWeekGrid(
        formatDate(localDate(-sinceMonday), await seed.dateFormat()),
        weekdayNames.map((name, index) => `${localDate(index - sinceMonday).getDate()}${name}`),
      );
    },
  );

  test(
    'Case:time-V02 [TC-TIME-002] Add a time entry to the timesheet',
    { tag: ['@smoke', '@positive'] },
    async ({ seed }) => {
      const { project, activity, timesheet } = await prepareOwner(seed);
      await timesheet.goto();
      await timesheet.startEditing();

      await timesheet.addRow();
      await timesheet.selectProjectAndActivity(project.name, activity.name);
      await timesheet.enterMondayHours('8.00');
      await timesheet.save();

      await timesheet.assertSavedEntry(project.name, activity.name, '08:00');
    },
  );

  test(
    'Case:time-V03 [TC-TIME-003] Submit a timesheet for approval',
    { tag: ['@positive'] },
    async ({ seed }) => {
      const { project, activity, timesheet } = await prepareOwner(seed);
      await timesheet.goto();
      await timesheet.startEditing();
      await timesheet.selectProjectAndActivity(project.name, activity.name);
      await timesheet.enterMondayHours('8.00');
      await timesheet.save();
      await timesheet.assertSavedEntry(project.name, activity.name, '08:00');

      // The app submits immediately: the case's confirmation step does not exist.
      await timesheet.submit();

      await timesheet.assertStatus('Submitted');
    },
  );

  test(
    'Case:time-I01 [TC-TIME-004] Timesheet row without a project is rejected',
    { tag: ['@negative'] },
    async ({ seed }) => {
      const { timesheet } = await prepareOwner(seed);
      await timesheet.goto();
      await timesheet.startEditing();

      await timesheet.addRow();
      await timesheet.save();

      // The app words these "Select a Project/Activity" rather than "Required".
      await timesheet.assertRowErrors(['Select a Project', 'Select an Activity']);
    },
  );

  for (const { id, caseId, type, hours, title } of [
    { id: 'I02', caseId: 'TC-TIME-005', type: '@negative', hours: '-2', title: 'Negative hours are rejected' },
    { id: 'E01', caseId: 'TC-TIME-006', type: '@edge', hours: '25', title: 'More than 24 hours in a day is rejected' },
  ]) {
    test(`Case:time-${id} [${caseId}] ${title}`, { tag: [type] }, async ({ seed }) => {
      const { project, activity, timesheet } = await prepareOwner(seed);
      await timesheet.goto();
      await timesheet.startEditing();
      await timesheet.addRow();
      await timesheet.selectProjectAndActivity(project.name, activity.name);

      await timesheet.enterMondayHours(hours);
      await timesheet.save();

      await timesheet.assertRowErrors(['Should Be Less Than 24 and in HH:MM or Decimal Format']);
    });
  }

  test(
    'Case:time-V04 [TC-TIME-007] Admin views an employee timesheet',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      const { project, activity, customer, employee, ess } = await prepareOwner(seed);
      await seed.timesheet(ess, { project, activity, customer }, true);
      const employeeTimesheet = new EmployeeTimesheetPage(authenticatedPage);

      await employeeTimesheet.openFor(employee.firstName, employee.fullName);

      await employeeTimesheet.assertEntry(project.name, activity.name, '08:00');
    },
  );

  test(
    'Case:time-V05 [TC-TIME-008] Admin approves a submitted timesheet',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage, seed }) => {
      const { project, activity, customer, employee, ess } = await prepareOwner(seed);
      await seed.timesheet(ess, { project, activity, customer }, true);
      const employeeTimesheet = new EmployeeTimesheetPage(authenticatedPage);
      await employeeTimesheet.openFor(employee.firstName, employee.fullName);
      await employeeTimesheet.assertStatus('Submitted');

      await employeeTimesheet.approve();

      await employeeTimesheet.assertStatus('Approved');
    },
  );
});
