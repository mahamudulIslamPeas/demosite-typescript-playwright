import { Page } from '@playwright/test';
import { apiDelete, apiPost } from './api';
import { uniqueSuffix } from './data';

export type SeededEmployee = {
  empNumber: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  fullName: string;
};

/**
 * @description Creates a throwaway employee so a test never depends on shared demo records.
 * @param {Page} page - Authenticated page
 * @returns {Promise<SeededEmployee>} Identifiers and names of the new employee
 */
export async function createEmployee(page: Page): Promise<SeededEmployee> {
  const suffix = uniqueSuffix();
  const firstName = `Auto${suffix}`;
  const lastName = 'Tester';
  const employeeId = suffix.slice(-8);
  const { empNumber } = await apiPost<{ empNumber: number }>(page, '/pim/employees', {
    firstName,
    middleName: '',
    lastName,
    employeeId,
  });
  return { empNumber, employeeId, firstName, lastName, fullName: `${firstName} ${lastName}` };
}

/**
 * @description Removes an employee created by a test.
 * @param {Page} page - Authenticated page
 * @param {number} empNumber - Internal employee number
 * @returns {Promise<void>}
 */
export async function deleteEmployee(page: Page, empNumber: number): Promise<void> {
  await apiDelete(page, '/pim/employees', [empNumber]);
}
