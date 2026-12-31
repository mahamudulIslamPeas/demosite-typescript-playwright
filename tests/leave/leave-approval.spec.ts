import { LeaveListPage } from '../pages/LeaveListPage';
import { LeaveRequestDetailsPage } from '../pages/LeaveRequestDetailsPage';
import { formatDate } from '../utils/leaveTimeDates';
import { Seeder, test } from '../utils/leaveTimeFixture';

async function seedRequest(seed: Seeder, state: 'pending' | 'scheduled') {
  const employee = await seed.employee();
  const type = await seed.leaveType('Decide');
  const [day] = await seed.workingDays(1);
  await seed.entitlement(employee.empNumber, type.id, [day]);
  if (state === 'pending') {
    await seed.applyLeave(await seed.essSession(employee.empNumber), type.id, day);
  } else {
    await seed.assignLeave(employee.empNumber, type.id, day);
  }
  return { employee, type, date: formatDate(day, await seed.dateFormat()) };
}

async function findRequest(
  leaveList: LeaveListPage,
  request: Awaited<ReturnType<typeof seedRequest>>,
  status: string,
): Promise<void> {
  await leaveList.goto();
  await leaveList.setDateRange(request.date, request.date);
  await leaveList.selectEmployee(request.employee.firstName, request.employee.fullName);
  await leaveList.selectOnlyStatus(status);
  await leaveList.search();
  await leaveList.assertRows([[request.type.name, status]]);
}

// A future-dated approved request is labelled "Scheduled"; the app has no "Approved" status.
test.describe('Leave > Approve and reject', { tag: ['@leave', '@regression'] }, () => {
  test(
    'Case:leave-V09 [TC-LEAVE-013] Approve a pending leave request',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage, seed }) => {
      const request = await seedRequest(seed, 'pending');
      const leaveList = new LeaveListPage(authenticatedPage);
      const details = new LeaveRequestDetailsPage(authenticatedPage);
      await findRequest(leaveList, request, 'Pending Approval');
      await leaveList.openDetails([request.type.name]);

      await details.approve();

      await details.assertStatus('Scheduled');
    },
  );

  test(
    'Case:leave-V10 [TC-LEAVE-014] Reject a pending leave request with a comment',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      const request = await seedRequest(seed, 'pending');
      const leaveList = new LeaveListPage(authenticatedPage);
      const details = new LeaveRequestDetailsPage(authenticatedPage);
      await findRequest(leaveList, request, 'Pending Approval');
      await leaveList.openDetails([request.type.name]);

      // Rejecting does not prompt for a comment; it is added through the request's Comments dialog.
      await details.reject();
      await details.assertStatus('Rejected');

      await details.addComment(`Rejected by automation ${seed.suffix}`);
    },
  );

  test(
    'Case:leave-V11 [TC-LEAVE-015] Cancel an approved leave',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      const request = await seedRequest(seed, 'scheduled');
      const leaveList = new LeaveListPage(authenticatedPage);
      await findRequest(leaveList, request, 'Scheduled');

      await leaveList.cancelLeave([request.type.name]);

      await leaveList.selectOnlyStatus('Cancelled');
      await leaveList.search();
      await leaveList.assertRows([[request.type.name, 'Cancelled']]);
    },
  );
});
