import { EmployeeProfilePage } from '../pages/EmployeeProfilePage';
import { EmployeeRecordsPage } from '../pages/EmployeeRecordsPage';
import { test } from '../fixtures/auth.fixture';
import { uniqueSuffix } from '../utils/data';
import { createEmployee } from '../utils/employeeApi';
import {
  ReferenceRecord,
  createEmploymentStatus,
  createJobTitle,
  createPayGrade,
  createSkill,
  deleteEmployeesByName,
  deleteReference,
} from '../utils/pimApi';

test.describe('PIM > Job, salary, immigration and qualifications', { tag: ['@regression', '@pim'] }, () => {
  test(
    'Case:pim-V13 [TC-PIM-017] Edit employee Job details',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const suffix = uniqueSuffix();
      const joined = { year: 2024, month: 3, day: 15 };
      let jobTitle: ReferenceRecord | undefined;
      let status: ReferenceRecord | undefined;
      const employee = await createEmployee(authenticatedPage);
      try {
        jobTitle = await createJobTitle(authenticatedPage, `AutoTitle ${suffix}`);
        status = await createEmploymentStatus(authenticatedPage, `AutoStatus ${suffix}`);
        const profile = new EmployeeProfilePage(authenticatedPage);
        await profile.goto(employee.empNumber);
        await profile.openTab('Job');
        await profile.fillJobDetails(joined, jobTitle.name, status.name);
        await profile.save();
        await profile.reload();
        await profile.assertJobDetails(joined, jobTitle.name, status.name);
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
        await deleteReference(authenticatedPage, '/admin/job-titles', jobTitle);
        await deleteReference(authenticatedPage, '/admin/employment-statuses', status);
      }
    },
  );

  test(
    'Case:pim-V14 [TC-PIM-018] Add a Salary component and view it',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const suffix = uniqueSuffix();
      const component = `Basic ${suffix}`;
      let payGrade: ReferenceRecord | undefined;
      const employee = await createEmployee(authenticatedPage);
      try {
        payGrade = await createPayGrade(authenticatedPage, `AutoGrade ${suffix}`);
        const profile = new EmployeeProfilePage(authenticatedPage);
        await profile.goto(employee.empNumber);
        await profile.openTab('Salary');

        const records = new EmployeeRecordsPage(authenticatedPage);
        await records.openAddForm('Assigned Salary Components', 'Add Salary Component');
        await records.fillField('Salary Component', component);
        await records.selectOption('Pay Grade', payGrade.name);
        await records.selectOption('Currency', 'United States Dollar');
        await records.fillField('Amount', '5000');
        await records.save();
        await records.assertRow([component, '5000', 'United States Dollar']);
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
        await deleteReference(authenticatedPage, '/admin/pay-grades', payGrade);
      }
    },
  );

  test(
    'Case:pim-V15 [TC-PIM-019] Add a Passport immigration record',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const number = `P${uniqueSuffix()}`;
      const issued = { year: 2022, month: 1, day: 10 };
      const expiry = { year: 2032, month: 1, day: 9 };
      const employee = await createEmployee(authenticatedPage);
      try {
        const profile = new EmployeeProfilePage(authenticatedPage);
        await profile.goto(employee.empNumber);
        await profile.openTab('Immigration');

        const records = new EmployeeRecordsPage(authenticatedPage);
        await records.openAddForm('Assigned Immigration Records', 'Add Immigration');
        await records.chooseDocument('Passport');
        await records.fillField('Number', number);
        await records.fillDate('Issued Date', issued);
        await records.fillDate('Expiry Date', expiry);
        await records.save();
        await records.assertRow([number, 'Passport']);
        await records.assertRowDate(number, issued);
        await records.assertRowDate(number, expiry);
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );

  test(
    'Case:pim-V16 [TC-PIM-023] Add an Education qualification',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const employee = await createEmployee(authenticatedPage);
      try {
        const profile = new EmployeeProfilePage(authenticatedPage);
        await profile.goto(employee.empNumber);
        await profile.openTab('Qualifications');

        const records = new EmployeeRecordsPage(authenticatedPage);
        await records.openAddForm('Education', 'Add Education');
        await records.selectOption('Level', "Bachelor's Degree");
        await records.fillField('Year', '2020');
        await records.fillField('GPA/Score', '3.8');
        await records.save();
        await records.assertRow(["Bachelor's Degree", '2020', '3.8']);
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
      }
    },
  );

  test(
    'Case:pim-V17 [TC-PIM-024] Add a Skill to an employee',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      let skill: ReferenceRecord | undefined;
      const employee = await createEmployee(authenticatedPage);
      try {
        skill = await createSkill(authenticatedPage, `AutoSkill ${uniqueSuffix()}`);
        const profile = new EmployeeProfilePage(authenticatedPage);
        await profile.goto(employee.empNumber);
        await profile.openTab('Qualifications');

        const records = new EmployeeRecordsPage(authenticatedPage);
        await records.openAddForm('Skills', 'Add Skill');
        await records.selectOption('Skill', skill.name);
        await records.fillField('Years of Experience', '3');
        await records.save();
        await records.assertRow([skill.name, '3']);
      } finally {
        await deleteEmployeesByName(authenticatedPage, employee.firstName);
        await deleteReference(authenticatedPage, '/admin/skills', skill);
      }
    },
  );
});
