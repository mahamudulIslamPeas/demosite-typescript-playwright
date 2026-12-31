import { Page } from '@playwright/test';
import { apiDelete, apiGet, apiPost } from './api';

export type ReferenceRecord = { id: number; name: string };

/**
 * @description Finds employees whose name matches, including ones created through the UI.
 * @param {Page} page - Authenticated page
 * @param {string} name - Unique name fragment used by the test
 * @returns {Promise<number[]>} Internal employee numbers of the matches
 */
export async function findEmployeeNumbers(page: Page, name: string): Promise<number[]> {
  const query = `nameOrId=${encodeURIComponent(name)}&includeEmployees=currentAndPast`;
  const employees = await apiGet<{ empNumber: number }[]>(page, `/pim/employees?${query}`);
  return employees.map((employee) => employee.empNumber);
}

/**
 * @description Deletes every employee matching a test-owned name; does nothing when none is left.
 * @param {Page} page - Authenticated page
 * @param {string} name - Unique name fragment used by the test
 * @returns {Promise<void>}
 */
export async function deleteEmployeesByName(page: Page, name: string): Promise<void> {
  const empNumbers = await findEmployeeNumbers(page, name);
  if (empNumbers.length > 0) {
    await apiDelete(page, '/pim/employees', empNumbers);
  }
}

/**
 * @description Deletes the PIM reports carrying a test-owned name.
 * @param {Page} page - Authenticated page
 * @param {string} name - Exact report name
 * @returns {Promise<void>}
 */
export async function deleteReportsByName(page: Page, name: string): Promise<void> {
  const reports = await apiGet<{ id: number; name: string }[]>(page, '/pim/reports/defined?limit=0');
  const ids = reports.filter((report) => report.name === name).map((report) => report.id);
  if (ids.length > 0) {
    await apiDelete(page, '/pim/reports/defined', ids);
  }
}

/**
 * @description Creates a throwaway job title for a job-details test.
 * @param {Page} page - Authenticated page
 * @param {string} name - Unique title
 * @returns {Promise<ReferenceRecord>} The new record
 */
export async function createJobTitle(page: Page, name: string): Promise<ReferenceRecord> {
  const { id } = await apiPost<{ id: number }>(page, '/admin/job-titles', {
    title: name,
    description: '',
    note: '',
  });
  return { id, name };
}

/**
 * @description Creates a throwaway employment status for a job-details test.
 * @param {Page} page - Authenticated page
 * @param {string} name - Unique status name
 * @returns {Promise<ReferenceRecord>} The new record
 */
export async function createEmploymentStatus(page: Page, name: string): Promise<ReferenceRecord> {
  const { id } = await apiPost<{ id: number }>(page, '/admin/employment-statuses', { name });
  return { id, name };
}

/**
 * @description Creates a throwaway pay grade with a US Dollar salary range.
 * @param {Page} page - Authenticated page
 * @param {string} name - Unique pay grade name
 * @returns {Promise<ReferenceRecord>} The new record
 */
export async function createPayGrade(page: Page, name: string): Promise<ReferenceRecord> {
  const { id } = await apiPost<{ id: number }>(page, '/admin/pay-grades', { name });
  await apiPost(page, `/admin/pay-grades/${id}/currencies`, {
    currencyId: 'USD',
    minSalary: 1000,
    maxSalary: 10000,
  });
  return { id, name };
}

/**
 * @description Creates a throwaway skill for a qualifications test.
 * @param {Page} page - Authenticated page
 * @param {string} name - Unique skill name
 * @returns {Promise<ReferenceRecord>} The new record
 */
export async function createSkill(page: Page, name: string): Promise<ReferenceRecord> {
  const { id } = await apiPost<{ id: number }>(page, '/admin/skills', { name, description: '' });
  return { id, name };
}

/**
 * @description Removes reference data created by one of the functions above.
 * @param {Page} page - Authenticated page
 * @param {string} path - Collection path, e.g. /admin/skills
 * @param {ReferenceRecord | undefined} record - Record to delete, if it was created
 * @returns {Promise<void>}
 */
export async function deleteReference(
  page: Page,
  path: string,
  record: ReferenceRecord | undefined,
): Promise<void> {
  if (record) {
    await apiDelete(page, path, [record.id]);
  }
}

/**
 * @description Adds an emergency contact to a test-owned employee.
 * @param {Page} page - Authenticated page
 * @param {number} empNumber - Internal employee number
 * @param {string} name - Contact name
 * @returns {Promise<void>}
 */
export async function createEmergencyContact(page: Page, empNumber: number, name: string): Promise<void> {
  await apiPost(page, `/pim/employees/${empNumber}/emergency-contacts`, {
    name,
    relationship: 'Spouse',
    homePhone: '555-1234',
    officePhone: '',
    mobilePhone: '',
  });
}
