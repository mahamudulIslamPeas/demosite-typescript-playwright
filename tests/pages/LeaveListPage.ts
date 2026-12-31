import { Locator, Page, expect } from '@playwright/test';
import { chooseOption, chooseSuggestion, inputGroup } from '../utils/oxd';

export class LeaveListPage {
  /** @description Leave link in the main side menu */
  private readonly leaveMenuLink = this.page.getByRole('link', { name: 'Leave', exact: true });

  /** @description "Leave List" tab in the Leave top bar */
  private readonly leaveListTab = this.page.getByRole('link', { name: 'Leave List' });

  /** @description Title of the list, "Leave List" for admins and "My Leave List" for own leave */
  private readonly pageHeading = this.page.getByRole('heading', { name: /Leave List$/ });

  /** @description Column headers of the results table */
  private readonly columnHeaders = this.page.getByRole('columnheader');

  /** @description One row per leave request in the results table */
  private readonly rows = this.page.locator('.oxd-table-body .oxd-table-card');

  /** @description From Date input of the filter panel */
  private readonly fromDateInput = inputGroup(this.page, 'From Date').getByRole('textbox');

  /** @description To Date input of the filter panel */
  private readonly toDateInput = inputGroup(this.page, 'To Date').getByRole('textbox');

  /** @description Multi-select of leave statuses */
  private readonly statusGroup = inputGroup(this.page, 'Show Leave with Status');

  /** @description Removable chips of the selected statuses */
  private readonly statusChips = this.page.locator('.oxd-multiselect-chips-selected');

  /** @description Leave Type dropdown of the filter panel */
  private readonly leaveTypeGroup = inputGroup(this.page, 'Leave Type');

  /** @description Employee Name type-ahead of the filter panel */
  private readonly employeeGroup = inputGroup(this.page, 'Employee Name');

  /** @description Button that runs the filter */
  private readonly searchButton = this.page.getByRole('button', { name: 'Search' });

  /** @description Button that restores the default filters */
  private readonly resetButton = this.page.getByRole('button', { name: 'Reset' });

  /** @description "View Leave Details" entry of a row's overflow menu */
  private readonly viewDetailsMenuItem = this.page.getByText('View Leave Details', { exact: true });

  /** @description "Cancel Leave" entry of a row's overflow menu */
  private readonly cancelMenuItem = this.page.getByText('Cancel Leave', { exact: true });

  /** @description Success toast shown after a row action */
  private readonly successToast = this.page.locator('.oxd-toast').filter({ hasText: 'Success' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the Leave module from the side menu and then the Leave List tab.
   * @returns {Promise<void>}
   */
  async openFromSidebar(): Promise<void> {
    await this.leaveMenuLink.click();
    console.log('[LeaveListPage]-Clicked Leave in the side menu');

    await this.leaveListTab.click();
    console.log('[LeaveListPage]-Opened the Leave List tab');

    await expect(this.page).toHaveURL(/leave\/viewLeaveList/);
    console.log('[LeaveListPage]-Asserted: URL is the Leave List');

    await expect(this.pageHeading).toBeVisible();
    console.log('[LeaveListPage]-Asserted: Leave List heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the admin Leave List.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.open('/web/index.php/leave/viewLeaveList');
    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the signed-in employee's own leave list.
   * @returns {Promise<void>}
   */
  async gotoMyLeave(): Promise<void> {
    await this.open('/web/index.php/leave/viewMyLeaveList');
    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts every expected column header is present.
   * @param {string[]} names - Header texts
   * @returns {Promise<void>}
   */
  async assertColumns(names: string[]): Promise<void> {
    for (const name of names) {
      await expect(this.columnHeaders.filter({ hasText: name })).toBeVisible();
      console.log(`[LeaveListPage]-Asserted: column "${name}" is visible`);
    }
    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Sets the From and To date filters.
   * @param {string} from - Date in the instance's display format
   * @param {string} to - Date in the instance's display format
   * @returns {Promise<void>}
   */
  async setDateRange(from: string, to: string): Promise<void> {
    // To Date goes first: typing a From Date later than the current To Date raises a validation error.
    for (const [input, value] of [[this.toDateInput, to], [this.fromDateInput, from]] as const) {
      await input.fill(value);
      await input.press('Tab');
      console.log(`[LeaveListPage]-Filled date filter with ${value}`);

      await expect(input).toHaveValue(value);
      console.log(`[LeaveListPage]-Asserted: date filter holds ${value}`);
    }
    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Makes the given status the only selected one.
   * @param {string} status - Status option text, e.g. "Scheduled"
   * @returns {Promise<void>}
   */
  async selectOnlyStatus(status: string): Promise<void> {
    const selected = await this.statusChips.allInnerTexts();
    if (!selected.some((chip) => chip.trim() === status)) {
      await chooseOption(this.statusGroup, status);
      console.log(`[LeaveListPage]-Added status "${status}"`);
    }
    for (const chip of selected.map((text) => text.trim()).filter((text) => text !== status)) {
      await this.statusChips.filter({ hasText: chip }).locator('i').click();
      console.log(`[LeaveListPage]-Removed status "${chip}"`);
    }
    await expect(this.statusChips).toHaveText([status]);
    console.log(`[LeaveListPage]-Asserted: only "${status}" is selected`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Selects a leave type in the filter panel.
   * @param {string} name - Leave type name
   * @returns {Promise<void>}
   */
  async selectLeaveType(name: string): Promise<void> {
    await chooseOption(this.leaveTypeGroup, name);
    console.log(`[LeaveListPage]-Selected leave type ${name}`);

    await expect(this.leaveTypeGroup).toContainText(name);
    console.log('[LeaveListPage]-Asserted: leave type filter shows the selection');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Restricts the list to one employee through the type-ahead.
   * @param {string} firstName - Unique first name of the employee
   * @param {string} fullName - Suggestion text to pick
   * @returns {Promise<void>}
   */
  async selectEmployee(firstName: string, fullName: string): Promise<void> {
    await chooseSuggestion(this.employeeGroup, firstName);
    console.log(`[LeaveListPage]-Selected employee ${fullName}`);

    await expect(this.employeeGroup.getByRole('textbox')).toHaveValue(new RegExp(firstName));
    console.log('[LeaveListPage]-Asserted: employee filter holds the employee');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Runs the search and waits for the result list to come back.
   * @returns {Promise<void>}
   */
  async search(): Promise<void> {
    const response = this.page.waitForResponse((res) => res.url().includes('/leave-requests?'), { timeout: 60_000 });
    await this.searchButton.click();
    console.log('[LeaveListPage]-Clicked Search');

    expect((await response).ok()).toBeTruthy();
    console.log('[LeaveListPage]-Asserted: search request succeeded');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Reset and proves the filters and the underlying query are back to default.
   * @param {string} filteredDate - Date used in both date filters before the reset
   * @returns {Promise<void>}
   */
  async reset(filteredDate: string): Promise<void> {
    const response = this.page.waitForResponse((res) => res.url().includes('/leave-requests?'), { timeout: 60_000 });
    await this.resetButton.click();
    console.log('[LeaveListPage]-Clicked Reset');

    const query = new URL((await response).url()).searchParams;
    expect(query.has('empNumber')).toBeFalsy();
    expect(query.has('leaveTypeId')).toBeFalsy();
    console.log('[LeaveListPage]-Asserted: list was reloaded without employee or leave type filters');

    await expect(this.employeeGroup.getByRole('textbox')).toHaveValue('');
    console.log('[LeaveListPage]-Asserted: employee filter is empty');

    await expect(this.leaveTypeGroup).toContainText('-- Select --');
    console.log('[LeaveListPage]-Asserted: leave type filter is cleared');

    await expect(this.fromDateInput).not.toHaveValue(filteredDate);
    await expect(this.toDateInput).not.toHaveValue(filteredDate);
    console.log('[LeaveListPage]-Asserted: date filters no longer hold the filtered day');

    await expect(this.statusChips).toHaveText(['Pending Approval']);
    console.log('[LeaveListPage]-Asserted: status filter is back to Pending Approval');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the list holds exactly these rows, each containing all the given texts.
   * @param {string[][]} expected - Texts per row, in any order
   * @returns {Promise<void>}
   */
  async assertRows(expected: string[][]): Promise<void> {
    await expect(this.rows).toHaveCount(expected.length);
    console.log(`[LeaveListPage]-Asserted: ${expected.length} row(s) listed`);

    for (const texts of expected) {
      await expect(this.row(texts)).toHaveCount(1);
      console.log(`[LeaveListPage]-Asserted: a row shows ${texts.join(', ')}`);
    }
    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the detail page of the row matching the texts, via its overflow menu.
   * @param {string[]} texts - Texts identifying the row
   * @returns {Promise<void>}
   */
  async openDetails(texts: string[]): Promise<void> {
    await this.row(texts).locator('.oxd-table-dropdown').getByRole('button').click();
    console.log('[LeaveListPage]-Opened the row overflow menu');

    await this.viewDetailsMenuItem.click();
    console.log('[LeaveListPage]-Clicked View Leave Details');

    await expect(this.page).toHaveURL(/viewLeaveRequest/);
    console.log('[LeaveListPage]-Asserted: leave request detail page is open');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Cancels the leave of the row matching the texts.
   * @param {string[]} texts - Texts identifying the row
   * @returns {Promise<void>}
   */
  async cancelLeave(texts: string[]): Promise<void> {
    // Admin rows of scheduled leave offer Cancel only inside the overflow menu.
    await this.row(texts).locator('.oxd-table-dropdown').getByRole('button').click();
    console.log('[LeaveListPage]-Opened the row overflow menu');

    await this.cancelMenuItem.click();
    console.log('[LeaveListPage]-Clicked Cancel Leave');

    await expect(this.successToast).toBeVisible();
    console.log('[LeaveListPage]-Asserted: success toast is visible');

    await this.page.waitForTimeout(3_000);
  }

  private row(texts: string[]): Locator {
    return texts.reduce((row, text) => row.filter({ hasText: text }), this.rows);
  }

  private async open(path: string): Promise<void> {
    const response = this.page.waitForResponse((res) => res.url().includes('/leave-requests?'), { timeout: 60_000 });
    await this.page.goto(path);
    console.log(`[LeaveListPage]-Navigated to ${path}`);

    await response;
    await expect(this.pageHeading).toBeVisible();
    console.log('[LeaveListPage]-Asserted: list heading is visible');

    await expect(this.searchButton).toBeEnabled();
    console.log('[LeaveListPage]-Asserted: Search button is enabled');
  }
}
