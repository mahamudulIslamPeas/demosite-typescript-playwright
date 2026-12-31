import path from 'node:path';
import { test } from '../fixtures/recPerf.fixture';
import { CandidateFormPage } from '../pages/CandidateFormPage';
import { CandidateListPage } from '../pages/CandidateListPage';
import { CandidateProfilePage } from '../pages/CandidateProfilePage';
import { RecPerfTableComponent } from '../pages/RecPerfTableComponent';
import { uniqueSuffix } from '../utils/data';
import { currentYearDate } from '../utils/recPerfDate';
import type { RecPerfSandbox } from '../utils/recPerfSandbox';

const resumeName = 'candidate-resume.pdf';
const resumePath = path.join(__dirname, '..', 'fixtures', 'files', resumeName);

async function seedCandidate(sandbox: RecPerfSandbox) {
  const manager = await sandbox.employee();
  const jobTitle = await sandbox.jobTitle();
  const vacancy = await sandbox.vacancy(jobTitle.id, manager.empNumber);
  return { manager, vacancy, candidate: await sandbox.candidate(vacancy.id) };
}

test.describe('Recruitment > Candidates', { tag: ['@regression', '@recruitment'] }, () => {
  test(
    'Case:recruitment-V05 [TC-REC-008] Candidates list loads with its columns',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const list = new CandidateListPage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await list.goto();

      await table.assertColumns([
        'Vacancy',
        'Candidate',
        'Hiring Manager',
        'Date of Application',
        'Status',
        'Actions',
      ]);
    },
  );

  test(
    'Case:recruitment-V06 [TC-REC-009] Add a new candidate manually',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const manager = await sandbox.employee();
      const jobTitle = await sandbox.jobTitle();
      const vacancy = await sandbox.vacancy(jobTitle.id, manager.empNumber);
      const suffix = uniqueSuffix();
      const lastName = `Candidate${suffix}`;
      const list = new CandidateListPage(authenticatedPage);
      const form = new CandidateFormPage(authenticatedPage);
      const profile = new CandidateProfilePage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await list.goto();
      await list.openAddForm();
      await form.selectVacancy(vacancy.name);
      await form.fillName('Test', lastName);
      await form.fillEmail(`testcandidate+${suffix}@example.com`);
      await form.save();
      await profile.assertStatus('Application Initiated');

      await list.goto();
      await table.filterByOption('Vacancy', vacancy.name);
      await table.search();
      await table.assertRow(lastName, [vacancy.name, 'Application Initiated']);
    },
  );

  test(
    'Case:recruitment-I03 [TC-REC-010] Blank required candidate fields are rejected',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const list = new CandidateListPage(authenticatedPage);
      const form = new CandidateFormPage(authenticatedPage);

      await list.goto();
      await list.openAddForm();
      await form.save();

      await form.assertRequiredErrors();
    },
  );

  test(
    'Case:recruitment-I04 [TC-REC-011] Invalid candidate email is rejected',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const list = new CandidateListPage(authenticatedPage);
      const form = new CandidateFormPage(authenticatedPage);

      await list.goto();
      await list.openAddForm();
      await form.fillName('Test', `Candidate${uniqueSuffix()}`);
      await form.fillEmail('invalid-email');
      await form.save();

      await form.assertEmailFormatError();
    },
  );

  test(
    'Case:recruitment-V07 [TC-REC-012] Attach a PDF resume to a new candidate',
    { tag: ['@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const suffix = uniqueSuffix();
      const list = new CandidateListPage(authenticatedPage);
      const form = new CandidateFormPage(authenticatedPage);
      const profile = new CandidateProfilePage(authenticatedPage);
      // The sandbox records the created candidate so it is deleted afterwards.
      void sandbox;

      await list.goto();
      await list.openAddForm();
      await form.fillName('Resume', `Candidate${suffix}`);
      await form.fillEmail(`resume+${suffix}@example.com`);
      await form.attachResume(resumePath, resumeName);
      await form.save();

      await profile.assertResumeAttached(resumeName);
    },
  );

  test(
    'Case:recruitment-V08 [TC-REC-013] Shortlist a candidate',
    { tag: ['@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const { vacancy, candidate } = await seedCandidate(sandbox);
      const list = new CandidateListPage(authenticatedPage);
      const profile = new CandidateProfilePage(authenticatedPage);
      const table = new RecPerfTableComponent(authenticatedPage);

      await list.goto();
      await table.filterByOption('Vacancy', vacancy.name);
      await table.search();
      await table.assertRow(candidate.name, ['Application Initiated']);
      await list.openCandidate(candidate.name);
      await profile.shortlist('Shortlisted by automated test');

      await profile.assertStatus('Shortlisted');
    },
  );

  test(
    'Case:recruitment-V09 [TC-REC-014] Schedule an interview for a shortlisted candidate',
    { tag: ['@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const { manager, candidate } = await seedCandidate(sandbox);
      await sandbox.shortlist(candidate.id);
      const profile = new CandidateProfilePage(authenticatedPage);

      await profile.goto(candidate.id);
      await profile.assertStatus('Shortlisted');
      await profile.scheduleInterview({
        title: `Technical Interview ${uniqueSuffix()}`,
        interviewerQuery: manager.firstName,
        interviewerName: manager.fullName,
        date: currentYearDate(12, 30),
        time: '10:00 AM',
      });

      await profile.assertStatus('Interview Scheduled');
    },
  );

  test(
    'Case:recruitment-V10 [TC-REC-015] Reject a candidate',
    { tag: ['@positive'] },
    async ({ authenticatedPage, sandbox }) => {
      const { candidate } = await seedCandidate(sandbox);
      const profile = new CandidateProfilePage(authenticatedPage);

      await profile.goto(candidate.id);
      await profile.reject('Rejected by automated test');

      await profile.assertStatus('Rejected');
    },
  );
});
