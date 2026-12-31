import { LeaveFormPage } from '../pages/LeaveFormPage';
import { LeaveListPage } from '../pages/LeaveListPage';
import { formatDate } from '../utils/leaveTimeDates';
import { Seeder, test } from '../utils/leaveTimeFixture';

async function prepareApplicant(seed: Seeder, days: Date[]) {
  const employee = await seed.employee();
  const type = await seed.leaveType('Apply');
  await seed.entitlement(employee.empNumber, type.id, days);
  const ess = await seed.essSession(employee.empNumber);
  return { employee, type, ess, format: await seed.dateFormat() };
}

test.describe('Leave > Apply', { tag: ['@leave', '@regression'] }, () => {
  test(
    'Case:leave-V06 [TC-LEAVE-006] Apply leave with valid data',
    { tag: ['@smoke', '@positive'] },
    async ({ seed }) => {
      const [day] = await seed.workingDays(1);
      const { type, ess, format } = await prepareApplicant(seed, [day]);
      const form = new LeaveFormPage(ess);
      await form.gotoApply();

      await form.selectLeaveType(type.name);
      await form.setDates(formatDate(day, format), formatDate(day, format));
      await form.fillComment(`Automated request ${seed.suffix}`);
      await form.submitAndExpectSaved();

      const myLeave = new LeaveListPage(ess);
      await myLeave.gotoMyLeave();
      await myLeave.setDateRange(formatDate(day, format), formatDate(day, format));
      await myLeave.search();
      await myLeave.assertRows([[type.name, formatDate(day, format), 'Pending Approval']]);
    },
  );

  test(
    'Case:leave-I01 [TC-LEAVE-007] Apply leave with From Date after To Date is blocked',
    { tag: ['@negative'] },
    async ({ seed }) => {
      const [earlier, later] = await seed.workingDays(2);
      const { type, ess, format } = await prepareApplicant(seed, [earlier, later]);
      const form = new LeaveFormPage(ess);
      await form.gotoApply();

      await form.selectLeaveType(type.name);
      await form.setDates(formatDate(later, format), formatDate(earlier, format));
      await form.submit();

      // The app's wording differs from the case's "To date must be after from date".
      await form.assertToDateError('To date should be after from date');
    },
  );

  test(
    'Case:leave-I02 [TC-LEAVE-008] Apply leave without a Leave Type shows Required',
    { tag: ['@negative'] },
    async ({ seed }) => {
      const [day] = await seed.workingDays(1);
      const { ess, format } = await prepareApplicant(seed, [day]);
      const form = new LeaveFormPage(ess);
      await form.gotoApply();

      await form.setDates(formatDate(day, format), formatDate(day, format));
      await form.submit();

      await form.assertLeaveTypeError('Required');
    },
  );

  test(
    'Case:leave-E01 [TC-LEAVE-009] Apply leave for dates 30 days in the past',
    { tag: ['@edge'] },
    async ({ seed }) => {
      const [day] = await seed.workingDays(1, -30);
      const { type, ess, format } = await prepareApplicant(seed, [day]);
      const form = new LeaveFormPage(ess);
      await form.gotoApply();

      // The case only asks to observe: the application accepts past-dated requests.
      await form.selectLeaveType(type.name);
      await form.setDates(formatDate(day, format), formatDate(day, format));
      await form.submitAndExpectSaved();

      const myLeave = new LeaveListPage(ess);
      await myLeave.gotoMyLeave();
      await myLeave.setDateRange(formatDate(day, format), formatDate(day, format));
      await myLeave.search();
      await myLeave.assertRows([[type.name, formatDate(day, format), 'Pending Approval']]);
    },
  );

  test(
    'Case:leave-V07 [TC-LEAVE-010] Apply a half day of leave',
    { tag: ['@positive'] },
    async ({ seed }) => {
      const [day] = await seed.workingDays(1);
      const { type, ess, format } = await prepareApplicant(seed, [day]);
      const form = new LeaveFormPage(ess);
      await form.gotoApply();

      await form.selectLeaveType(type.name);
      await form.setDates(formatDate(day, format), formatDate(day, format));
      await form.assertBalance('10.00 Day(s)');
      await form.selectDuration('Half Day - Morning');
      await form.submitAndExpectSaved();

      const myLeave = new LeaveListPage(ess);
      await myLeave.gotoMyLeave();
      await myLeave.setDateRange(formatDate(day, format), formatDate(day, format));
      await myLeave.search();
      // Columns: balance 9.50 and number of days 0.50.
      await myLeave.assertRows([[type.name, 'Half Day', '9.50', '0.50']]);
    },
  );
});

