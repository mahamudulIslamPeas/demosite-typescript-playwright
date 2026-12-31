import { ProjectReportPage } from '../pages/ProjectReportPage';
import { ProjectsPage } from '../pages/ProjectsPage';
import { formatDate, localDate } from '../utils/leaveTimeDates';
import { test } from '../utils/leaveTimeFixture';

test.describe('Time > Project info and reports', { tag: ['@time', '@regression'] }, () => {
  test(
    'Case:time-V09 [TC-TIME-012] Add a new project',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage, seed }) => {
      const customer = await seed.customer();
      const name = `Test Automation Project ${seed.suffix}`;
      seed.onCleanup(() => seed.removeProjectByName(name));
      const projects = new ProjectsPage(authenticatedPage);
      await projects.goto();

      await projects.addProject(name, customer.name);

      await projects.goto();
      await projects.searchProject(name, customer.name);
    },
  );

  test(
    'Case:time-V10 [TC-TIME-013] Add a project activity',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      // The seeded project already owns "Development", so the new activity gets a suffix.
      const { project, customer } = await seed.project();
      const name = `Development ${seed.suffix}`;
      const projects = new ProjectsPage(authenticatedPage);
      await projects.goto();
      await projects.searchProject(project.name, customer.name);
      await projects.openListedProject();

      await projects.addActivity(name);

      await projects.assertActivityListed(name);
    },
  );

  test(
    'Case:time-V11 [TC-TIME-014] Delete a project activity',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      const { project, activity, customer } = await seed.project();
      const projects = new ProjectsPage(authenticatedPage);
      await projects.goto();
      await projects.searchProject(project.name, customer.name);
      await projects.openListedProject();
      await projects.assertActivityListed(activity.name);

      await projects.deleteActivity(activity.name);
    },
  );

  test(
    'Case:time-V12 [TC-TIME-015] Generate a project time report',
    { tag: ['@positive'] },
    async ({ authenticatedPage, seed }) => {
      const data = await seed.project();
      const employee = await seed.employee();
      const ess = await seed.essSession(employee.empNumber);
      seed.onCleanup(() => seed.removeTimesheetRows(ess, data));
      await seed.timesheet(ess, data, false);
      const format = await seed.dateFormat();
      const report = new ProjectReportPage(authenticatedPage);

      await report.generate(data.project.name, formatDate(localDate(-7), format), formatDate(localDate(7), format));

      await report.assertActivityHours(data.activity.name, '8.00');
    },
  );
});
