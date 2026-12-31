import { Page, expect } from '@playwright/test';
import { chooseOption, chooseSuggestion, inputGroup } from '../utils/oxd';

export class TimesheetPage {
  /** @description Time link in the main side menu */
  private readonly timeMenuLink = this.page.getByRole('link', { name: 'Time', exact: true });

  /** @description "Timesheets" drop-down of the Time top bar */
  private readonly timesheetsMenu = this.page.getByRole('listitem').filter({ hasText: /^Timesheets/ });

  /** @description "My Timesheets" entry of the drop-down */
  private readonly myTimesheetsItem = this.page.getByRole('menuitem', { name: 'My Timesheets' });

  /** @description Title of the current user's timesheet */
  private readonly myHeading = this.page.getByRole('heading', { name: 'My Timesheet' });

  /** @description Week range field above the grid */
  private readonly periodInput = this.page.locator('.oxd-layout-context').getByRole('textbox').first();

  /** @description Column headers of the timesheet grid */
  private readonly columnHeaders = this.page.getByRole('columnheader');

  /** @description Line showing the approval status */
  private readonly statusLine = this.page.getByText(/^Status:/);

  /** @description Button that switches the timesheet into edit mode */
  private readonly editButton = this.page.getByRole('button', { name: 'Edit' });

  /** @description Button that submits the timesheet for approval */
  private readonly submitButton = this.page.getByRole('button', { name: 'Submit' });

  /** @description Title of the edit mode */
  private readonly editHeading = this.page.getByRole('heading', { name: 'Edit Timesheet' });

  /** @description Control that appends an empty entry row */
  private readonly addRowButton = this.page
    .locator('table tbody tr')
    .filter({ hasText: 'Add Row' })
    .getByRole('button');

  /** @description Editable entry rows, each with its own project type-ahead */
  private readonly entryRows = this.page
    .locator('table tbody tr')
    .filter({ has: this.page.getByPlaceholder('Type for hints...') });

  /** @description Save button of the edit mode */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Saved grid rows in view mode */
  private readonly gridRows = this.page.locator('table').first().locator('tbody tr');

  /** @description Toast confirming an action */
  private readonly successToast = this.page.locator('.oxd-toast').filter({ hasText: 'Success' });

  constructor(private readonly page: Page) {}

  /**
   * @description Reaches My Timesheets through Time > Timesheets.
   * @returns {Promise<void>}
   */
  async openFromSidebar(): Promise<void> {
    await this.timeMenuLink.click();
    console.log('[TimesheetPage]-Clicked Time in the side menu');

    await this.timesheetsMenu.click();
    console.log('[TimesheetPage]-Opened the Timesheets menu');

    await this.myTimesheetsItem.click();
    console.log('[TimesheetPage]-Clicked My Timesheets');

    await expect(this.myHeading).toBeVisible();
    console.log('[TimesheetPage]-Asserted: My Timesheet heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the signed-in user's timesheet for the current week.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/time/viewMyTimesheet');
    console.log('[TimesheetPage]-Navigated to My Timesheet');

    await expect(this.editButton).toBeEnabled();
    console.log('[TimesheetPage]-Asserted: Edit button is enabled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the grid covers the week that starts on the given Monday.
   * @param {string} weekStart - Monday in the instance's display format
   * @param {string[]} dayHeaders - e.g. "28Mon", one per day of the week
   * @returns {Promise<void>}
   */
  async assertWeekGrid(weekStart: string, dayHeaders: string[]): Promise<void> {
    await expect(this.periodInput).toHaveValue(new RegExp(`^${weekStart} to `));
    console.log(`[TimesheetPage]-Asserted: period starts on ${weekStart}`);

    await expect(this.columnHeaders.first()).toBeVisible();
    await expect(this.columnHeaders).toContainText([
      'Project',
      'Activity',
      ...dayHeaders.map((header) => new RegExp(header.replace(/(\d+)(\D+)/, '$1\\s*$2'))),
      'Total',
    ]);
    console.log('[TimesheetPage]-Asserted: grid shows project, activity, seven days and total');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Switches the timesheet into edit mode.
   * @returns {Promise<void>}
   */
  async startEditing(): Promise<void> {
    await this.editButton.click();
    console.log('[TimesheetPage]-Clicked Edit');

    await expect(this.editHeading).toBeVisible();
    console.log('[TimesheetPage]-Asserted: Edit Timesheet is open');

    await expect(this.entryRows).toHaveCount(1);
    console.log('[TimesheetPage]-Asserted: one blank entry row is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Add Row, then drops the initial blank row so only the added one is saved.
   * @returns {Promise<void>}
   */
  async addRow(): Promise<void> {
    await this.addRowButton.click();
    console.log('[TimesheetPage]-Clicked Add Row');

    await expect(this.entryRows).toHaveCount(2);
    console.log('[TimesheetPage]-Asserted: a second row appeared');

    await this.entryRows.first().getByRole('button').last().click();
    console.log('[TimesheetPage]-Removed the initial blank row');

    await expect(this.entryRows).toHaveCount(1);
    console.log('[TimesheetPage]-Asserted: only the added row remains');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the project and activity of the entry row.
   * @param {string} project - Project name
   * @param {string} activity - Activity name
   * @returns {Promise<void>}
   */
  async selectProjectAndActivity(project: string, activity: string): Promise<void> {
    const row = this.entryRows.first();
    await chooseSuggestion(inputGroup(row, 'Project'), project);
    console.log('[TimesheetPage]-Selected the project');

    await expect(row.getByPlaceholder('Type for hints...')).toHaveValue(new RegExp(project));
    console.log('[TimesheetPage]-Asserted: project is selected');

    await chooseOption(row.locator('td').nth(1), activity);
    console.log('[TimesheetPage]-Selected the activity');

    await expect(row.locator('td').nth(1)).toContainText(activity);
    console.log('[TimesheetPage]-Asserted: activity is selected');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Types hours into the Monday cell of the entry row and leaves the cell.
   * @param {string} hours - Value to type
   * @returns {Promise<void>}
   */
  async enterMondayHours(hours: string): Promise<void> {
    const cell = this.entryRows.first().locator('.--duration-input input').first();
    await cell.fill(hours);
    await cell.press('Tab');
    console.log(`[TimesheetPage]-Entered ${hours} hours for Monday`);

    await expect(cell).toHaveValue(hours);
    console.log('[TimesheetPage]-Asserted: cell holds the entered value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Save without expecting a particular outcome.
   * @returns {Promise<void>}
   */
  async save(): Promise<void> {
    await this.saveButton.click();
    console.log('[TimesheetPage]-Clicked Save');

    await expect(this.columnHeaders.first()).toBeVisible();
    console.log('[TimesheetPage]-Asserted: timesheet grid is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the validation messages of the entry row and that edit mode was kept.
   * @param {string[]} messages - Expected messages in page order
   * @returns {Promise<void>}
   */
  async assertRowErrors(messages: string[]): Promise<void> {
    await expect(this.entryRows.locator('.oxd-input-field-error-message')).toHaveText(messages);
    console.log(`[TimesheetPage]-Asserted: errors read ${messages.join(', ')}`);

    await expect(this.editHeading).toBeVisible();
    console.log('[TimesheetPage]-Asserted: nothing was saved, still editing');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts a saved row shows the project, activity and hours.
   * @param {string} project - Project name
   * @param {string} activity - Activity name
   * @param {string} hours - Hours as the grid renders them, e.g. "08:00"
   * @returns {Promise<void>}
   */
  async assertSavedEntry(project: string, activity: string, hours: string): Promise<void> {
    const row = this.gridRows.filter({ hasText: project });
    await expect(row).toContainText(activity);
    await expect(row).toContainText(hours);
    console.log(`[TimesheetPage]-Asserted: ${project} / ${activity} shows ${hours}`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Submits the timesheet; the app asks for no confirmation.
   * @returns {Promise<void>}
   */
  async submit(): Promise<void> {
    await this.submitButton.click();
    console.log('[TimesheetPage]-Clicked Submit');

    await expect(this.successToast).toBeVisible();
    console.log('[TimesheetPage]-Asserted: success toast is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the approval status of the displayed timesheet.
   * @param {string} status - e.g. "Submitted"
   * @returns {Promise<void>}
   */
  async assertStatus(status: string): Promise<void> {
    await expect(this.statusLine).toHaveText(`Status: ${status}`);
    console.log(`[TimesheetPage]-Asserted: status is ${status}`);

    await this.page.waitForTimeout(3_000);
  }
}
