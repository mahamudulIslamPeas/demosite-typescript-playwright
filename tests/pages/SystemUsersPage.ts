import { Locator, Page, expect } from '@playwright/test';
import { inputGroup } from '../utils/oxd';

export class SystemUsersPage {
  /** @description Page heading of the user list */
  private readonly heading = this.page.getByRole('heading', { name: 'System Users' });

  /** @description Username field of the search filter */
  private readonly usernameFilter = inputGroup(this.page, 'Username').getByRole('textbox');

  /** @description Search button of the filter panel */
  private readonly searchButton = this.page.getByRole('button', { name: 'Search' });

  /** @description Data rows of the user table */
  private readonly rows = this.page.locator('.oxd-table-card');

  /** @description "No Records Found" text above the table (the toast repeats it) */
  private readonly noRecordsText = this.page
    .locator('.orangehrm-paper-container')
    .getByText('No Records Found', { exact: true });

  constructor(private readonly page: Page) {}

  private rowFor(username: string): Locator {
    return this.rows.filter({ has: this.page.getByRole('cell', { name: username, exact: true }) });
  }

  /**
   * @description Opens the System Users list.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/admin/viewSystemUsers');
    console.log('[SystemUsersPage]-Navigated to System Users');

    await expect(this.heading).toBeVisible();
    console.log('[SystemUsersPage]-Asserted: System Users heading is visible');

    await expect(this.rows.first()).toBeVisible();
    console.log('[SystemUsersPage]-Asserted: user rows are loaded');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Searches the list by username and waits for the result.
   * @param {string} username - Username to search for
   * @returns {Promise<void>}
   */
  async searchByUsername(username: string): Promise<void> {
    await this.usernameFilter.fill(username);
    console.log('[SystemUsersPage]-Filled the username filter');

    await expect(this.usernameFilter).toHaveValue(username);
    console.log('[SystemUsersPage]-Asserted: username filter holds the value');

    const response = this.page.waitForResponse(
      (candidate) =>
        candidate.url().includes('/api/v2/admin/users') && candidate.url().includes('username='),
    );
    await this.searchButton.click();
    await response;
    console.log('[SystemUsersPage]-Clicked Search and received the result');

    await expect(this.searchButton).toBeEnabled();
    console.log('[SystemUsersPage]-Asserted: search button is ready again');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the search returned exactly the one matching user.
   * @param {string} username - Username that was searched
   * @returns {Promise<void>}
   */
  async assertOnlyMatch(username: string): Promise<void> {
    await expect(this.rows).toHaveCount(1);
    console.log('[SystemUsersPage]-Asserted: exactly one row is shown');

    await expect(this.rowFor(username)).toBeVisible();
    console.log(`[SystemUsersPage]-Asserted: the row is for "${username}"`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the role, employee and status shown for one user.
   * @param {string} username - Username identifying the row
   * @param {string} role - Expected user role
   * @param {string} employeeName - Expected employee name
   * @param {'Enabled' | 'Disabled'} status - Expected status
   * @returns {Promise<void>}
   */
  async assertUser(
    username: string,
    role: string,
    employeeName: string,
    status: 'Enabled' | 'Disabled',
  ): Promise<void> {
    const row = this.rowFor(username);
    for (const value of [role, employeeName, status]) {
      await expect(row.getByRole('cell', { name: value, exact: true })).toBeVisible();
      console.log(`[SystemUsersPage]-Asserted: row of "${username}" shows "${value}"`);
    }

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the empty-result message and that no rows remain.
   * @returns {Promise<void>}
   */
  async assertNoRecordsFound(): Promise<void> {
    await expect(this.noRecordsText).toBeVisible();
    console.log('[SystemUsersPage]-Asserted: "No Records Found" is shown');

    await expect(this.rows).toHaveCount(0);
    console.log('[SystemUsersPage]-Asserted: the table is empty');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the edit form of one user through its pencil icon.
   * @param {string} username - Username identifying the row
   * @returns {Promise<void>}
   */
  async clickEdit(username: string): Promise<void> {
    await this.rowFor(username)
      .locator('button')
      .filter({ has: this.page.locator('.bi-pencil-fill') })
      .click();
    console.log(`[SystemUsersPage]-Clicked edit on "${username}"`);

    await expect(this.page.getByRole('heading', { name: 'Edit User' })).toBeVisible();
    console.log('[SystemUsersPage]-Asserted: Edit User form is open');

    await this.page.waitForTimeout(3_000);
  }
}
