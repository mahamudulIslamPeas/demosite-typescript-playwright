import { Page, expect } from '@playwright/test';
import { mkdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { apiGet } from './api';

export type Organization = Record<string, string | null> & { name: string };

const ORGANIZATION_PATH = '/web/index.php/api/v2/admin/organization';
const LOCK_DIR = join(tmpdir(), 'orangehrm-organization.lock');
const STALE_LOCK_MS = 240_000;
const RENAME_MARKER = /( QA-[a-z0-9]+)+$/;

// The organization name is one global value, so browser projects must take turns editing it.
async function acquireLock(): Promise<void> {
  for (;;) {
    try {
      await mkdir(LOCK_DIR);
      return;
    } catch {
      let age = 0;
      try {
        age = Date.now() - (await stat(LOCK_DIR)).mtimeMs;
      } catch {
        // The holder released the lock between mkdir and stat.
      }
      if (age > STALE_LOCK_MS) await rm(LOCK_DIR, { recursive: true, force: true });
      await new Promise((resolve) => setTimeout(resolve, 1_000));
    }
  }
}

/**
 * @description Runs a test body that renames the organization, then restores the original name
 *   even when the body fails. A leftover marker from an interrupted run is stripped.
 * @param {Page} page - Authenticated page
 * @param {string} suffix - Unique suffix for the temporary name
 * @param {(temporaryName: string) => Promise<void>} body - Steps that rename and verify
 * @returns {Promise<void>}
 */
export async function withRestoredOrganizationName(
  page: Page,
  suffix: string,
  body: (temporaryName: string) => Promise<void>,
): Promise<void> {
  await acquireLock();
  try {
    const before = await apiGet<Organization>(page, '/admin/organization');
    const originalName = before.name.replace(RENAME_MARKER, '');
    try {
      await body(`${originalName} QA-${suffix}`);
    } finally {
      const current = await apiGet<Organization>(page, '/admin/organization');
      const response = await page.request.put(ORGANIZATION_PATH, {
        data: { ...current, name: originalName },
      });
      expect(response.ok(), `restoring organization name -> ${response.status()}`).toBeTruthy();
    }
  } finally {
    await rm(LOCK_DIR, { recursive: true, force: true });
  }
}
