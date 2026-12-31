import { test } from '../fixtures/recPerf.fixture';
import { MyTrackersPage } from '../pages/MyTrackersPage';
import { RecPerfTableComponent } from '../pages/RecPerfTableComponent';
import { TrackerFormPage } from '../pages/TrackerFormPage';
import { TrackerListPage } from '../pages/TrackerListPage';
import { uniqueSuffix } from '../utils/data';
import type { RecPerfSandbox } from '../utils/recPerfSandbox';

// My Trackers is limited to the logged-in user, so the tracker has to be about the administrator.
async function seedOwnTracker(sandbox: RecPerfSandbox) {
  const admin = await sandbox.currentEmployee();
  const reviewer = await sandbox.employee();
  return sandbox.tracker(admin.empNumber, reviewer.empNumber);
}

test.describe('Performance > Trackers', { tag: ['@regression', '@performance'] }, () => {
  test(
    'Case:performance-V05 [TC-PERF-008] Add a performance tracker',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const employee = await sandbox.employee();
      const reviewer = await sandbox.employee();
      const name = `Q1 2026 Tracker ${uniqueSuffix()}`;
      const list = new TrackerListPage(authenticatedPage);
      const form = new TrackerFormPage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await list.goto();
      await list.openAddForm();
      await form.fillName(name);
      await form.selectEmployee(employee.firstName, employee.fullName);
      await form.addReviewer(reviewer.firstName, reviewer.fullName);
      await form.save();

      await list.goto();
      await table.filterBySuggestion('Employee Name', employee.firstName, employee.fullName);
      await table.search();
      await table.assertRow(name, [employee.firstName]);
    },
  );

  test(
    'Case:performance-V06 [TC-PERF-009] View my performance trackers',
    { tag: ['@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const tracker = await seedOwnTracker(sandbox);
      const trackers = new MyTrackersPage(authenticatedPage);

      await trackers.goto();

      await trackers.assertTrackerListed(tracker.name);
    },
  );

  test(
    'Case:performance-V07 [TC-PERF-010] Add a log entry to a performance tracker',
    { tag: ['@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const tracker = await seedOwnTracker(sandbox);
      const suffix = uniqueSuffix();
      const trackers = new MyTrackersPage(authenticatedPage);

      await trackers.goto();
      await trackers.openTracker(tracker.name);
      await trackers.addLog(`Achievement ${suffix}`, `Comment ${suffix}`);

      await trackers.assertLogListed(`Achievement ${suffix}`, `Comment ${suffix}`);
    },
  );
});
