import { Page, expect } from '@playwright/test';
import { inputGroup } from '../utils/oxd';

export class EmployeeListPage {
  /** @description PIM entry of the sidebar menu */
  private readonly pimMenuLink = this.page.getByRole('link', { name: 'PIM' });

  /** @description Content area below the top bar */
  private readonly content = this.page.locator('.oxd-layout-context');

  /** @description Title of the employee search card */
  private readonly listHeading = this.page.getByRole('heading', { name: 'Employee Information' });

  /** @description Column headers of the employee table */
  private readonly columnHeaders = this.page.getByRole('columnheader');

  /** @description Employee Name type-ahead of the search form */
  private readonly employeeNameInput = inputGroup(this.page, 'Employee Name').getByRole('textbox');

  /** @description Employee Id input of the search form */
  private readonly employeeIdInput = inputGroup(this.page, 'Employee Id').getByRole('textbox');

  /** @description Supervisor Name type-ahead of the search form */
  private readonly supervisorInput = inputGroup(this.page, 'Supervisor Name').getByRole('textbox');

  /** @description Selected value of the Employment Status dropdown */
  private readonly statusValue = inputGroup(this.page, 'Employment Status').locator('.oxd-select-text-input');

  /** @description Selected value of the Job Title dropdown */
  private readonly jobTitleValue = inputGroup(this.page, 'Job Title').locator('.oxd-select-text-input');

  /** @description Selected value of the Sub Unit dropdown */
  private readonly subUnitValue = inputGroup(this.page, 'Sub Unit').locator('.oxd-select-text-input');

  /** @description Button that runs the search */
  private readonly searchButton = this.page.getByRole('button', { name: 'Search' });

  /** @description Button that clears the search filters */
  private readonly resetButton = this.page.getByRole('button', { name: 'Reset' });

  /** @description Record counter shown above the table */
  private readonly recordCount = this.page
    .locator('.orangehrm-horizontal-padding')
    .getByText(/\(\d+\) Records? Found/);

  /** @description Data rows of the employee table */
  private readonly rows = this.page.locator('.oxd-table-body .oxd-table-card');

  /** @description Button shown once rows are selected */
  private readonly deleteSelectedButton = this.page.getByRole('button', { name: 'Delete Selected' });

  /** @description Confirmation dialog of a deletion */
  private readonly confirmDialog = this.page.getByRole('dialog');

  /** @description Confirm button inside the deletion dialog */
  private readonly confirmDeleteButton = this.page.getByRole('button', { name: 'Yes, Delete' });

  /** @description Toast notification shown after an operation */
  private readonly toast = this.page.locator('.oxd-toast');

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the Employee List directly by URL.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/pim/viewEmployeeList');
    console.log('[EmployeeListPage]-Navigated to the employee list');

    await expect(this.listHeading).toBeVisible();
    console.log('[EmployeeListPage]-Asserted: search card is visible');

    await expect(this.rows.first()).toBeVisible();
    console.log('[EmployeeListPage]-Asserted: table rows are loaded');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the Employee List through the PIM sidebar entry.
   * @returns {Promise<void>}
   */
  async openFromSidebar(): Promise<void> {
    await this.pimMenuLink.click();
    console.log('[EmployeeListPage]-Clicked PIM in the sidebar');

    await expect(this.page).toHaveURL(/\/pim\/viewEmployeeList/);
    console.log('[EmployeeListPage]-Asserted: URL is the employee list');

    await expect(this.listHeading).toBeVisible();
    console.log('[EmployeeListPage]-Asserted: search card is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the table exposes each expected column.
   * @param {string[]} headers - Header captions
   * @returns {Promise<void>}
   */
  async assertColumnHeaders(headers: string[]): Promise<void> {
    for (const header of headers) {
      const escaped = header.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      await expect(this.columnHeaders.filter({ hasText: new RegExp(`^${escaped}`) })).toBeVisible();
      console.log(`[EmployeeListPage]-Asserted: column "${header}" is visible`);
    }

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Searches the list by employee name.
   * @param {string} name - Name to search for
   * @returns {Promise<void>}
   */
  async searchByName(name: string): Promise<void> {
    await this.employeeNameInput.fill(name);
    console.log('[EmployeeListPage]-Filled Employee Name filter');

    await expect(this.employeeNameInput).toHaveValue(name);
    console.log('[EmployeeListPage]-Asserted: Employee Name filter holds the value');

    await this.searchButton.click();
    console.log('[EmployeeListPage]-Clicked Search');

    await expect(this.searchButton).toBeEnabled();
    console.log('[EmployeeListPage]-Asserted: search form is ready');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Searches the list by Employee Id.
   * @param {string} employeeId - Id to search for
   * @returns {Promise<void>}
   */
  async searchByEmployeeId(employeeId: string): Promise<void> {
    await this.employeeIdInput.fill(employeeId);
    console.log('[EmployeeListPage]-Filled Employee Id filter');

    await expect(this.employeeIdInput).toHaveValue(employeeId);
    console.log('[EmployeeListPage]-Asserted: Employee Id filter holds the value');

    await this.searchButton.click();
    console.log('[EmployeeListPage]-Clicked Search');

    await expect(this.searchButton).toBeEnabled();
    console.log('[EmployeeListPage]-Asserted: search form is ready');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the result is exactly the one expected employee.
   * @param {string} employeeId - Expected Id
   * @param {string} firstName - Expected first name
   * @param {string} lastName - Expected last name
   * @returns {Promise<void>}
   */
  async assertSingleResult(employeeId: string, firstName: string, lastName: string): Promise<void> {
    await expect(this.recordCount).toHaveText('(1) Record Found');
    console.log('[EmployeeListPage]-Asserted: one record is reported');

    await expect(this.rows).toHaveCount(1);
    console.log('[EmployeeListPage]-Asserted: one row is listed');

    const cells = this.rows.first().getByRole('cell');
    await expect(cells.nth(1)).toHaveText(employeeId);
    await expect(cells.nth(2)).toHaveText(firstName);
    await expect(cells.nth(3)).toHaveText(lastName);
    console.log('[EmployeeListPage]-Asserted: row shows the expected Id and names');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the empty state of a search without matches.
   * @returns {Promise<void>}
   */
  async assertNoRecordsFound(): Promise<void> {
    await expect(this.recordCount).toHaveCount(0);
    await expect(this.content.getByText('No Records Found').first()).toBeVisible();
    console.log('[EmployeeListPage]-Asserted: "No Records Found" is shown');

    await expect(this.rows).toHaveCount(0);
    console.log('[EmployeeListPage]-Asserted: the table has no rows');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clears all search filters.
   * @returns {Promise<void>}
   */
  async resetFilters(): Promise<void> {
    await this.resetButton.click();
    console.log('[EmployeeListPage]-Clicked Reset');

    await expect(this.employeeIdInput).toHaveValue('');
    console.log('[EmployeeListPage]-Asserted: Employee Id filter is empty');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies every filter is back to its default and the unfiltered list is shown.
   * @returns {Promise<void>}
   */
  async assertFiltersCleared(): Promise<void> {
    await expect(this.employeeNameInput).toHaveValue('');
    await expect(this.employeeIdInput).toHaveValue('');
    await expect(this.supervisorInput).toHaveValue('');
    console.log('[EmployeeListPage]-Asserted: text filters are empty');

    await expect(this.statusValue).toHaveText('-- Select --');
    await expect(this.jobTitleValue).toHaveText('-- Select --');
    await expect(this.subUnitValue).toHaveText('-- Select --');
    console.log('[EmployeeListPage]-Asserted: dropdown filters are unselected');

    await expect(this.recordCount).toHaveText(/\(([2-9]|\d{2,})\) Records Found/);
    console.log('[EmployeeListPage]-Asserted: more than one record is listed again');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the profile of the employee listed with the given Id.
   * @param {string} employeeId - Id shown in the row
   * @returns {Promise<void>}
   */
  async openRecord(employeeId: string): Promise<void> {
    await this.rows.filter({ hasText: employeeId }).getByRole('cell').nth(1).click();
    console.log('[EmployeeListPage]-Clicked the employee row');

    await expect(this.page).toHaveURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+/);
    console.log('[EmployeeListPage]-Asserted: the employee profile is open');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Selects the checkbox of the employee listed with the given Id.
   * @param {string} employeeId - Id shown in the row
   * @returns {Promise<void>}
   */
  async selectRecord(employeeId: string): Promise<void> {
    const row = this.rows.filter({ hasText: employeeId });
    await row.locator('.oxd-checkbox-input').click();
    console.log('[EmployeeListPage]-Selected the employee checkbox');

    await expect(row.getByRole('checkbox')).toBeChecked();
    console.log('[EmployeeListPage]-Asserted: checkbox is checked');

    await expect(this.deleteSelectedButton).toBeVisible();
    console.log('[EmployeeListPage]-Asserted: Delete Selected is offered');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Deletes the selected employees and confirms the dialog.
   * @returns {Promise<void>}
   */
  async deleteSelected(): Promise<void> {
    await this.deleteSelectedButton.click();
    console.log('[EmployeeListPage]-Clicked Delete Selected');

    await expect(this.confirmDialog).toContainText('Are you Sure?');
    console.log('[EmployeeListPage]-Asserted: confirmation dialog is shown');

    await this.confirmDeleteButton.click();
    console.log('[EmployeeListPage]-Confirmed the deletion');

    await expect(this.toast.filter({ hasText: 'Successfully Deleted' })).toBeVisible();
    console.log('[EmployeeListPage]-Asserted: deletion toast is shown');

    await this.page.waitForTimeout(3_000);
  }
}
