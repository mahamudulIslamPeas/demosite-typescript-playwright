import { LeaveListPage } from '../pages/LeaveListPage';
import { formatDate } from '../utils/leaveTimeDates';
import { test } from '../utils/leaveTimeFixture';

test.describe('Leave > Leave List', { tag: ['@leave', '@regression'] }, () => {
  test(
    'Case:leave-V01 [TC-LEAVE-001] Leave module loads and displays the Leave List',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const leaveList = new LeaveListPage(authenticatedPage);

      await leaveList.openFromSidebar();

      await leaveList.assertColumns([
        'Date',
        'Employee Name',
        'Leave Type',
        'Leave Balance (Days)',
        'Number of Days',
        'Status',
        'Comments',
        'Actions',
      ]);
    },
  );

  test(
    'Case:leave-V02 [TC-LEAVE-002] Filter leave list by status Pending Approval',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      const employee = await seed.employee();
      const type = await seed.leaveType('Status');
      const [pending, scheduled] = await seed.workingDays(2);
      await seed.entitlement(employee.empNumber, type.id, [pending, scheduled]);
      const ess = await seed.essSession(employee.empNumber);
      await seed.applyLeave(ess, type.id, pending);
      await seed.assignLeave(employee.empNumber, type.id, scheduled);
      const format = await seed.dateFormat();
      const leaveList = new LeaveListPage(authenticatedPage);
      await leaveList.goto();

      await leaveList.setDateRange(formatDate(pending, format), formatDate(scheduled, format));
      await leaveList.selectEmployee(employee.firstName, employee.fullName);
      await leaveList.selectOnlyStatus('Pending Approval');
      await leaveList.search();

      await leaveList.assertRows([[formatDate(pending, format), 'Pending Approval']]);
    },
  );

  test(
    'Case:leave-V03 [TC-LEAVE-003] Filter leave list by Leave Type',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      const employee = await seed.employee();
      const wanted = await seed.leaveType('Wanted');
      const other = await seed.leaveType('Other');
      const [first, second] = await seed.workingDays(2);
      await seed.entitlement(employee.empNumber, wanted.id, [first]);
      await seed.entitlement(employee.empNumber, other.id, [second]);
      const ess = await seed.essSession(employee.empNumber);
      await seed.applyLeave(ess, wanted.id, first);
      await seed.applyLeave(ess, other.id, second);
      const format = await seed.dateFormat();
      const leaveList = new LeaveListPage(authenticatedPage);
      await leaveList.goto();

      await leaveList.setDateRange(formatDate(first, format), formatDate(second, format));
      await leaveList.selectEmployee(employee.firstName, employee.fullName);
      await leaveList.selectLeaveType(wanted.name);
      await leaveList.search();

      await leaveList.assertRows([[wanted.name, formatDate(first, format)]]);
    },
  );

  test(
    'Case:leave-V04 [TC-LEAVE-004] Leave list search with a date range',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      const employee = await seed.employee();
      const type = await seed.leaveType('Range');
      const days = await seed.workingDays(6);
      const inside = days[0];
      const outside = days[5];
      await seed.entitlement(employee.empNumber, type.id, [inside, outside]);
      const ess = await seed.essSession(employee.empNumber);
      await seed.applyLeave(ess, type.id, inside);
      await seed.applyLeave(ess, type.id, outside);
      const format = await seed.dateFormat();
      const leaveList = new LeaveListPage(authenticatedPage);
      await leaveList.goto();

      await leaveList.setDateRange(formatDate(inside, format), formatDate(days[2], format));
      await leaveList.selectEmployee(employee.firstName, employee.fullName);
      await leaveList.search();

      await leaveList.assertRows([[formatDate(inside, format)]]);
    },
  );

  test(
    'Case:leave-V05 [TC-LEAVE-005] Reset clears the leave list filters',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      const employee = await seed.employee();
      const type = await seed.leaveType('Reset');
      const [day] = await seed.workingDays(1);
      await seed.entitlement(employee.empNumber, type.id, [day]);
      const ess = await seed.essSession(employee.empNumber);
      await seed.applyLeave(ess, type.id, day);
      const format = await seed.dateFormat();
      const leaveList = new LeaveListPage(authenticatedPage);
      await leaveList.goto();
      await leaveList.setDateRange(formatDate(day, format), formatDate(day, format));
      await leaveList.selectEmployee(employee.firstName, employee.fullName);
      await leaveList.selectLeaveType(type.name);
      await leaveList.search();
      await leaveList.assertRows([[type.name]]);

      await leaveList.reset(formatDate(day, format));
    },
  );
});
