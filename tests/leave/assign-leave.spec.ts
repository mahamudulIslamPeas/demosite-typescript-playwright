import { LeaveFormPage } from '../pages/LeaveFormPage';
import { LeaveListPage } from '../pages/LeaveListPage';
import { formatDate } from '../utils/leaveTimeDates';
import { test } from '../utils/leaveTimeFixture';

test.describe('Leave > Assign Leave', { tag: ['@leave', '@regression'] }, () => {
  test(
    'Case:leave-V08 [TC-LEAVE-011] Assign leave to an employee',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage, seed }) => {
      const employee = await seed.employee();
      const type = await seed.leaveType('Assign');
      const [day] = await seed.workingDays(1);
      await seed.entitlement(employee.empNumber, type.id, [day]);
      const format = await seed.dateFormat();
      const form = new LeaveFormPage(authenticatedPage);
      await form.gotoAssign();

      await form.selectEmployee(employee.firstName);
      await form.selectLeaveType(type.name);
      await form.setDates(formatDate(day, format), formatDate(day, format));
      await form.fillComment(`Assigned by automation ${seed.suffix}`);
      await form.assertBalance('10.00 Day(s)');
      await form.submitAndExpectSaved();

      const leaveList = new LeaveListPage(authenticatedPage);
      await leaveList.goto();
      await leaveList.setDateRange(formatDate(day, format), formatDate(day, format));
      await leaveList.selectEmployee(employee.firstName, employee.fullName);
      await leaveList.selectOnlyStatus('Scheduled');
      await leaveList.search();
      await leaveList.assertRows([[type.name, formatDate(day, format), 'Scheduled']]);
    },
  );

  test(
    'Case:leave-I03 [TC-LEAVE-012] Assign leave with an empty employee shows Required',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const form = new LeaveFormPage(authenticatedPage);
      await form.gotoAssign();

      await form.submit();

      await form.assertEmployeeError('Required');
    },
  );
});
