import path from 'node:path';
import { AddEmployeePage } from '../pages/AddEmployeePage';
import { test } from '../fixtures/auth.fixture';
import { uniqueSuffix } from '../utils/data';
import { createEmployee } from '../utils/employeeApi';
import { deleteEmployeesByName } from '../utils/pimApi';

const photoPath = path.join(__dirname, '../fixtures/files/pim-profile.jpg');
const pdfPath = path.join(__dirname, '../fixtures/files/pim-document.pdf');

test.describe('PIM > Add Employee', { tag: ['@regression', '@pim'] }, () => {
  test(
    'Case:pim-V06 [TC-PIM-006] Add an employee with minimal required data',
    { tag: ['@smoke', '@positive'] },
    async ({ authenticatedPage }) => {
      const lastName = `Doe${uniqueSuffix()}`;
      try {
        const addEmployee = new AddEmployeePage(authenticatedPage);
        await addEmployee.goto();
        await addEmployee.fillFirstName('John');
        await addEmployee.fillLastName(lastName);
        await addEmployee.saveSuccessfully();
      } finally {
        await deleteEmployeesByName(authenticatedPage, lastName);
      }
    },
  );

  test(
    'Case:pim-I01 [TC-PIM-007] Add Employee fails with a blank First Name',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const lastName = `Smith${uniqueSuffix()}`;
      try {
        const addEmployee = new AddEmployeePage(authenticatedPage);
        await addEmployee.goto();
        await addEmployee.fillLastName(lastName);
        await addEmployee.clickSave();
        await addEmployee.assertFirstNameRequired();
      } finally {
        await deleteEmployeesByName(authenticatedPage, lastName);
      }
    },
  );

  test(
    'Case:pim-I02 [TC-PIM-008] Add Employee fails with a blank Last Name',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const firstName = `Jane${uniqueSuffix()}`;
      try {
        const addEmployee = new AddEmployeePage(authenticatedPage);
        await addEmployee.goto();
        await addEmployee.fillFirstName(firstName);
        await addEmployee.clickSave();
        await addEmployee.assertLastNameRequired();
      } finally {
        await deleteEmployeesByName(authenticatedPage, firstName);
      }
    },
  );

  test(
    'Case:pim-I03 [TC-PIM-009] Add Employee rejects a duplicate Employee ID',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const existing = await createEmployee(authenticatedPage);
      const lastName = `Dup${uniqueSuffix()}`;
      try {
        const addEmployee = new AddEmployeePage(authenticatedPage);
        await addEmployee.goto();
        await addEmployee.fillEmployeeId(existing.employeeId);
        await addEmployee.fillFirstName('John');
        await addEmployee.fillLastName(lastName);
        await addEmployee.clickSave();
        await addEmployee.assertEmployeeIdExists();
      } finally {
        await deleteEmployeesByName(authenticatedPage, lastName);
        await deleteEmployeesByName(authenticatedPage, existing.firstName);
      }
    },
  );

  test(
    'Case:pim-V07 [TC-PIM-010] Add an employee with a profile photo',
    { tag: ['@positive'] },
    async ({ authenticatedPage }) => {
      const suffix = uniqueSuffix();
      const lastName = `Test${suffix}`;
      try {
        const addEmployee = new AddEmployeePage(authenticatedPage);
        await addEmployee.goto();
        await addEmployee.fillFirstName('Photo');
        await addEmployee.fillLastName(lastName);
        await addEmployee.fillEmployeeId(suffix.slice(-8));
        await addEmployee.uploadPhoto(photoPath);
        await addEmployee.assertPhotoPreview();
        await addEmployee.saveSuccessfully();
        await addEmployee.assertProfilePhotoMatches(photoPath);
      } finally {
        await deleteEmployeesByName(authenticatedPage, lastName);
      }
    },
  );

  test(
    'Case:pim-I04 [TC-PIM-011] Add Employee photo upload rejects a PDF',
    { tag: ['@negative'] },
    async ({ authenticatedPage }) => {
      const addEmployee = new AddEmployeePage(authenticatedPage);
      await addEmployee.goto();
      await addEmployee.uploadPhoto(pdfPath);
      await addEmployee.assertFileTypeRejected();
    },
  );
});
