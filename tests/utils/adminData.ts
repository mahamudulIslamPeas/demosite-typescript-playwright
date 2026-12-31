import { Page } from '@playwright/test';
import { apiDelete, apiGet, apiPost } from './api';
import { uniqueSuffix } from './data';

type NamedRecord = { id: number; name: string };

/**
 * @description Seeds an enabled ESS system user for an employee the test created.
 * @param {Page} page - Authenticated page
 * @param {number} empNumber - Employee that owns the account
 * @returns {Promise<string>} The new username
 */
export async function createSystemUser(page: Page, empNumber: number): Promise<string> {
  const username = `auto_user_${uniqueSuffix()}`;
  await apiPost(page, '/admin/users', {
    username,
    password: `Test@${uniqueSuffix()}1A`,
    status: true,
    userRoleId: 2,
    empNumber,
  });
  return username;
}

/**
 * @description Removes the system user with this exact username, if it still exists.
 * @param {Page} page - Authenticated page
 * @param {string} username - Username created by the test
 * @returns {Promise<void>}
 */
export async function deleteSystemUser(page: Page, username: string): Promise<void> {
  const users = await apiGet<{ id: number; userName: string }[]>(
    page,
    `/admin/users?username=${encodeURIComponent(username)}`,
  );
  const ids = users.filter((user) => user.userName === username).map((user) => user.id);
  if (ids.length > 0) await apiDelete(page, '/admin/users', ids);
}

/**
 * @description Seeds a job title.
 * @param {Page} page - Authenticated page
 * @param {string} title - Unique job title
 * @returns {Promise<void>}
 */
export async function createJobTitle(page: Page, title: string): Promise<void> {
  await apiPost(page, '/admin/job-titles', { title, description: '', note: '' });
}

/**
 * @description Removes the job title with this exact name, if it still exists.
 * @param {Page} page - Authenticated page
 * @param {string} title - Job title created by the test
 * @returns {Promise<void>}
 */
export async function deleteJobTitle(page: Page, title: string): Promise<void> {
  const titles = await apiGet<{ id: number; title: string }[]>(page, '/admin/job-titles?limit=0');
  const ids = titles.filter((item) => item.title === title).map((item) => item.id);
  if (ids.length > 0) await apiDelete(page, '/admin/job-titles', ids);
}

/**
 * @description Removes the location or nationality with this exact name, if it still exists.
 * @param {Page} page - Authenticated page
 * @param {'locations' | 'nationalities'} resource - Admin collection to clean
 * @param {string} name - Record name created by the test
 * @returns {Promise<void>}
 */
export async function deleteByName(
  page: Page,
  resource: 'locations' | 'nationalities',
  name: string,
): Promise<void> {
  const query = resource === 'locations' ? `?name=${encodeURIComponent(name)}` : '?limit=0';
  const records = await apiGet<NamedRecord[]>(page, `/admin/${resource}${query}`);
  const ids = records.filter((record) => record.name === name).map((record) => record.id);
  if (ids.length > 0) await apiDelete(page, `/admin/${resource}`, ids);
}
