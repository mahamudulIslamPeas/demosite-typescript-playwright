import { AttendancePage } from '../pages/AttendancePage';
import { formatDate, localDate } from '../utils/leaveTimeDates';
import { Seeder, test } from '../utils/leaveTimeFixture';

// Punch state belongs to the signed-in user, so every test punches as its own throwaway employee.
async function prepareAttendee(seed: Seeder) {
  const employee = await seed.employee();
  const ess = await seed.essSession(employee.empNumber);
  const today = formatDate(localDate(0), await seed.dateFormat());
  return { employee, ess, today, attendance: new AttendancePage(ess), note: `Note ${seed.suffix}` };
}

test.describe('Time > Attendance', { tag: ['@time', '@regression'] }, () => {
  test(
    'Case:time-V06 [TC-TIME-009] Punch In records attendance',
    { tag: ['@smoke', '@positive'] },
    async ({ seed }) => {
      const { attendance, today, note } = await prepareAttendee(seed);
      // Punch In has its own menu entry; My Records has no Punch In button.
      await attendance.gotoPunch('in', today);

      await attendance.punchIn(note);

      await attendance.gotoMyRecords();
      await attendance.assertSingleRecord([today, note], '0.00');
    },
  );

  test(
    'Case:time-V07 [TC-TIME-010] Punch Out after Punch In calculates the duration',
    { tag: ['@positive'] },
    async ({ seed }) => {
      const { ess, attendance, today, note } = await prepareAttendee(seed);
      await seed.punch(ess, 'in', '00:00', note);
      await attendance.gotoPunch('out', today);

      await attendance.punchOutAt('02:00 AM');

      await attendance.gotoMyRecords();
      await attendance.assertSingleRecord([note, '02:00 AM', '2.00'], '2.00');
    },
  );

  test(
    'Case:time-V08 [TC-TIME-011] Admin views an employee attendance record',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      const { employee, ess, today, note } = await prepareAttendee(seed);
      await seed.punch(ess, 'in', '09:00', note);
      await seed.punch(ess, 'out', '10:00', '');
      const records = new AttendancePage(authenticatedPage);

      // Employee Records filters by a single date, not a date range.
      await records.viewEmployeeRecords(employee.firstName, today);

      await records.assertSingleRecord([note, '09:00 AM', '10:00 AM'], '1.00');
    },
  );
});
