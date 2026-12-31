import { test } from '../fixtures/recPerf.fixture';
import { KpiFormPage } from '../pages/KpiFormPage';
import { KpiListPage } from '../pages/KpiListPage';
import { RecPerfNavigationComponent } from '../pages/RecPerfNavigationComponent';
import { RecPerfTableComponent } from '../pages/RecPerfTableComponent';
import { uniqueSuffix } from '../utils/data';

test.describe('Performance > KPIs', { tag: ['@regression', '@performance'] }, () => {
  test(
    'Case:performance-V01 [TC-PERF-001] KPI list loads with its columns',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new RecPerfNavigationComponent(authenticatedPage);
      const list = new KpiListPage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await navigation.openModule('Performance');
      await navigation.openMenuItem('Configure', 'KPIs', /searchKpi/);

      await list.assertLoaded();
      await table.assertColumns([
        'Key Performance Indicator',
        'Job Title',
        'Min Rate',
        'Max Rate',
        'Is Default',
        'Actions',
      ]);
    },
  );

  test(
    'Case:performance-V02 [TC-PERF-002] Add a new KPI',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const jobTitle = await sandbox.jobTitle();
      const name = `Code Quality ${uniqueSuffix()}`;
      const list = new KpiListPage(authenticatedPage);
      const form = new KpiFormPage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await list.goto();
      await list.openAddForm();
      await form.fillName(name);
      await form.selectJobTitle(jobTitle.name);
      await form.fillRatings('0', '10');
      await form.save();
      await form.assertSaved();

      await list.goto();
      await table.filterByOption('Job Title', jobTitle.name);
      await table.search();
      await table.assertRow(name, [jobTitle.name]);
      await table.assertCells(name, ['0', '10']);
    },
  );

  test(
    'Case:performance-E01 [TC-PERF-003] Minimum rating above maximum rating is rejected',
    { tag: ['@edge'] },
    async ({ authenticatedPage, sandbox }) => {
      const jobTitle = await sandbox.jobTitle();
      const list = new KpiListPage(authenticatedPage);
      const form = new KpiFormPage(authenticatedPage);

      await list.goto();
      await list.openAddForm();
      await form.fillName(`Inverted Scale ${uniqueSuffix()}`);
      await form.selectJobTitle(jobTitle.name);
      await form.fillRatings('10', '5');
      await form.save();

      await form.assertRatingOrderErrors();
    },
  );

  test(
    'Case:performance-I01 [TC-PERF-004] Blank required KPI fields are rejected',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const list = new KpiListPage(authenticatedPage);
      const form = new KpiFormPage(authenticatedPage);

      await list.goto();
      await list.openAddForm();
      await form.fillRatings('', '');
      await form.save();

      await form.assertRequiredErrors();
    },
  );
});
