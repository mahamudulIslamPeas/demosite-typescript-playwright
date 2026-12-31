import { APIResponse, Page, expect } from '@playwright/test';

// Used only to seed and clean up data; behaviour under test always goes through the UI.
const API_ROOT = '/web/index.php/api/v2';

async function assertOk(response: APIResponse): Promise<void> {
  expect(response.ok(), `${response.url()} -> ${response.status()}`).toBeTruthy();
}

/**
 * @description Reads an OrangeHRM REST resource using the logged-in page session.
 * @param {Page} page - Authenticated page
 * @param {string} path - Path below /api/v2, starting with a slash
 * @returns {Promise<T>} The `data` member of the response body
 */
export async function apiGet<T>(page: Page, path: string): Promise<T> {
  const response = await page.request.get(`${API_ROOT}${path}`);
  await assertOk(response);
  return ((await response.json()) as { data: T }).data;
}

/**
 * @description Creates an OrangeHRM REST resource using the logged-in page session.
 * @param {Page} page - Authenticated page
 * @param {string} path - Path below /api/v2, starting with a slash
 * @param {Record<string, unknown>} body - JSON request body
 * @returns {Promise<T>} The `data` member of the response body
 */
export async function apiPost<T>(page: Page, path: string, body: Record<string, unknown>): Promise<T> {
  const response = await page.request.post(`${API_ROOT}${path}`, { data: body });
  await assertOk(response);
  return ((await response.json()) as { data: T }).data;
}

/**
 * @description Deletes OrangeHRM REST records by id; used to remove data a test created.
 * @param {Page} page - Authenticated page
 * @param {string} path - Collection path below /api/v2, starting with a slash
 * @param {number[]} ids - Record ids to delete
 * @returns {Promise<void>}
 */
export async function apiDelete(page: Page, path: string, ids: number[]): Promise<void> {
  await assertOk(await page.request.delete(`${API_ROOT}${path}`, { data: { ids } }));
}
