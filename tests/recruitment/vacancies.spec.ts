import { test } from '../fixtures/recPerf.fixture';
import { RecPerfNavigationComponent } from '../pages/RecPerfNavigationComponent';
import { RecPerfTableComponent } from '../pages/RecPerfTableComponent';
import { VacancyFormPage } from '../pages/VacancyFormPage';
import { VacancyListPage } from '../pages/VacancyListPage';
import { uniqueSuffix } from '../utils/data';

test.describe('Recruitment > Vacancies', { tag: ['@regression', '@recruitment'] }, () => {
  test(
    'Case:recruitment-V01 [TC-REC-001] Vacancies list loads with its columns',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const navigation = new RecPerfNavigationComponent(authenticatedPage);
      const list = new VacancyListPage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await navigation.openModule('Recruitment');
      await navigation.openTab('Vacancies', /viewJobVacancy/);

      await list.assertLoaded();
      await table.assertColumns(['Vacancy', 'Job Title', 'Hiring Manager', 'Status', 'Actions']);
    },
  );

  test(
    'Case:recruitment-V02 [TC-REC-002] Add a new job vacancy',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const manager = await sandbox.employee();
      const jobTitle = await sandbox.jobTitle();
      const name = `Senior QA Engineer ${uniqueSuffix()}`;
      const list = new VacancyListPage(authenticatedPage);
      const form = new VacancyFormPage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await list.goto();
      await list.openAddForm();
      await form.fillName(name);
      await form.selectJobTitle(jobTitle.name);
      await form.selectHiringManager(manager.firstName, manager.fullName);
      await form.fillPositions('2');
      await form.assertActive(true);
      await form.save();
      await form.assertSaved();

      await list.goto();
      await table.filterByOption('Job Title', jobTitle.name);
      await table.search();
      await table.assertRow(name, [jobTitle.name, manager.lastName, 'Active']);
    },
  );

  test(
    'Case:recruitment-I01 [TC-REC-003] Blank required vacancy fields are rejected',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const list = new VacancyListPage(authenticatedPage);
      const form = new VacancyFormPage(authenticatedPage);

      await list.goto();
      await list.openAddForm();
      await form.save();

      await form.assertRequiredErrors();
    },
  );

  test(
    'Case:recruitment-E01 [TC-REC-004] Zero number of positions is rejected',
    { tag: ['@edge'] },
    async ({ authenticatedPage, sandbox }) => {
      const manager = await sandbox.employee();
      const jobTitle = await sandbox.jobTitle();
      const list = new VacancyListPage(authenticatedPage);
      const form = new VacancyFormPage(authenticatedPage);

      await list.goto();
      await list.openAddForm();
      await form.fillName(`Zero Positions ${uniqueSuffix()}`);
      await form.selectJobTitle(jobTitle.name);
      await form.selectHiringManager(manager.firstName, manager.fullName);
      await form.fillPositions('0');
      await form.save();

      await form.assertPositionsError('Should be a number between 1-99');
    },
  );

  test(
    'Case:recruitment-I02 [TC-REC-005] Negative number of positions is rejected',
    { tag: ['@negative'] },
    async ({ authenticatedPage, sandbox }) => {
      const manager = await sandbox.employee();
      const jobTitle = await sandbox.jobTitle();
      const list = new VacancyListPage(authenticatedPage);
      const form = new VacancyFormPage(authenticatedPage);

      await list.goto();
      await list.openAddForm();
      await form.fillName(`Negative Positions ${uniqueSuffix()}`);
      await form.selectJobTitle(jobTitle.name);
      await form.selectHiringManager(manager.firstName, manager.fullName);
      await form.fillPositions('-1');
      await form.save();

      await form.assertPositionsError('Should be a numeric value');
    },
  );

  test(
    'Case:recruitment-V03 [TC-REC-006] Deactivate a vacancy from its edit form',
    { tag: ['@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const manager = await sandbox.employee();
      const jobTitle = await sandbox.jobTitle();
      const vacancy = await sandbox.vacancy(jobTitle.id, manager.empNumber);
      const list = new VacancyListPage(authenticatedPage);
      const form = new VacancyFormPage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await list.goto();
      await table.filterByOption('Job Title', jobTitle.name);
      await table.search();
      await table.editRow(vacancy.name);
      await form.assertEditing(vacancy.name);
      await form.assertActive(true);
      await form.deactivate();
      await form.saveChanges();

      await list.goto();
      await table.filterByOption('Job Title', jobTitle.name);
      await table.search();
      await table.assertRow(vacancy.name, ['Closed']);
      await table.filterByOption('Status', 'Active');
      await table.search();
      await table.assertNoRow(vacancy.name);
    },
  );

  test(
    'Case:recruitment-V04 [TC-REC-007] Search vacancies by job title',
    { tag: ['@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const manager = await sandbox.employee();
      const wanted = await sandbox.jobTitle();
      const other = await sandbox.jobTitle();
      const match = await sandbox.vacancy(wanted.id, manager.empNumber);
      const mismatch = await sandbox.vacancy(other.id, manager.empNumber);
      const list = new VacancyListPage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await list.goto();
      await table.filterByOption('Job Title', wanted.name);
      await table.search();

      await table.assertRow(match.name, [wanted.name]);
      await table.assertEveryRowContains(wanted.name);
      await table.assertNoRow(mismatch.name);
    },
  );
});
