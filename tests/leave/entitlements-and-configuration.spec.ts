import { LeaveEntitlementPage } from '../pages/LeaveEntitlementPage';
import { LeaveTypesPage } from '../pages/LeaveTypesPage';
import { apiGet } from '../utils/api';
import { localDate } from '../utils/leaveTimeDates';
import { test } from '../utils/leaveTimeFixture';

test.describe('Leave > Entitlements and configuration', { tag: ['@leave', '@regression'] }, () => {
  test(
    'Case:leave-V12 [TC-LEAVE-016] Add a leave entitlement for an employee',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      // Without a configured leave period the form offers none to pick. Defining one is a
      // global setting that cannot be undone on the shared demo, so the test does not do it.
      const periods = await apiGet<unknown[]>(authenticatedPage, '/leave/leave-periods').catch(() => []);
      test.skip(periods.length === 0, 'Blocked: no leave period is configured on this instance');
      const employee = await seed.employee();
      const type = await seed.leaveType('Entitle');
      const entitlement = new LeaveEntitlementPage(authenticatedPage);
      await entitlement.goto();

      await entitlement.selectEmployeeAndType(employee.firstName, type.name);
      await entitlement.selectLeavePeriod(localDate(0).getFullYear());
      await entitlement.fillEntitlement('7');
      await entitlement.save();

      await entitlement.assertSaved(type.name, '7');
    },
  );

  test(
    'Case:leave-I04 [TC-LEAVE-017] Negative entitlement days are rejected',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const entitlement = new LeaveEntitlementPage(authenticatedPage);
      await entitlement.goto();

      await entitlement.fillEntitlement('-5');
      await entitlement.save();

      await entitlement.assertEntitlementError('Should be a number with upto 2 decimal places');
    },
  );

  test.fixme(
    'Case:leave-V13 [TC-LEAVE-018] View Leave Calendar',
    { tag: ['@positive'] },
    // OrangeHRM 5 has no Leave Calendar: no menu entry, and /leave/viewLeaveCalendar renders blank.
    async () => {},
  );

  test(
    'Case:leave-V14 [TC-LEAVE-019] View Leave Types configuration',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      // The demo's built-in types differ per reset, so the list is checked against a known one.
      const type = await seed.leaveType('Listed');
      const leaveTypes = new LeaveTypesPage(authenticatedPage);

      await leaveTypes.goto();

      await leaveTypes.assertListed(type.name);
    },
  );

  test(
    'Case:leave-V15 [TC-LEAVE-020] Add a new Leave Type',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      const name = `Compassionate Leave ${seed.suffix}`;
      seed.onCleanup(() => seed.removeLeaveTypeByName(name));
      const leaveTypes = new LeaveTypesPage(authenticatedPage);
      await leaveTypes.goto();

      await leaveTypes.openAddForm();
      await leaveTypes.addLeaveType(name);

      await leaveTypes.assertListed(name);
    },
  );
});
