import { Page, expect } from '@playwright/test';
import { chooseSuggestion, inputGroup } from '../utils/oxd';

export class EmployeeTimesheetPage {
  /** @description Employee Name type-ahead of the selection form */
  private readonly employeeGroup = inputGroup(this.page, 'Employee Name');

  /** @description View button of the selection form, not the ones in the pending list */
  private readonly viewButton = this.page.locator('form').getByRole('button', { name: 'View' });

  /** @description Title of the selected employee's timesheet */
  private readonly timesheetHeading = this.page.getByRole('heading', { name: /^Timesheet for / });

  /** @description Rows of the timesheet grid */
  private readonly gridRows = this.page.locator('table').first().locator('tbody tr');

  /** @description Line showing the approval status */
  private readonly statusLine = this.page.getByText(/^Status:/);

  /** @description Button that approves a submitted timesheet */
  private readonly approveButton = this.page.getByRole('button', { name: 'Approve' });

  /** @description Toast confirming an action */
  private readonly successToast = this.page.locator('.oxd-toast').filter({ hasText: 'Success' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens Employee Timesheets, searches for an employee and views the timesheet.
   * @param {string} firstName - Unique first name of the employee
   * @param {string} fullName - Full name shown in the timesheet title
   * @returns {Promise<void>}
   */
  async openFor(firstName: string, fullName: string): Promise<void> {
    await this.page.goto('/web/index.php/time/viewEmployeeTimesheet');
    console.log('[EmployeeTimesheetPage]-Navigated to Employee Timesheets');

    await chooseSuggestion(this.employeeGroup, firstName);
    console.log('[EmployeeTimesheetPage]-Selected the employee');

    await this.viewButton.click();
    console.log('[EmployeeTimesheetPage]-Clicked View');

    await expect(this.timesheetHeading).toHaveText(`Timesheet for ${fullName}`);
    console.log('[EmployeeTimesheetPage]-Asserted: timesheet of the employee is open');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts a grid row shows the project, activity and hours.
   * @param {string} project - Project name
   * @param {string} activity - Activity name
   * @param {string} hours - Hours as rendered, e.g. "08:00"
   * @returns {Promise<void>}
   */
  async assertEntry(project: string, activity: string, hours: string): Promise<void> {
    const row = this.gridRows.filter({ hasText: project });
    await expect(row).toContainText(activity);
    await expect(row).toContainText(hours);
    console.log(`[EmployeeTimesheetPage]-Asserted: ${project} / ${activity} shows ${hours}`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Approves the submitted timesheet.
   * @returns {Promise<void>}
   */
  async approve(): Promise<void> {
    await this.approveButton.click();
    console.log('[EmployeeTimesheetPage]-Clicked Approve');

    await expect(this.successToast).toBeVisible();
    console.log('[EmployeeTimesheetPage]-Asserted: success toast is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the approval status of the timesheet.
   * @param {string} status - e.g. "Approved"
   * @returns {Promise<void>}
   */
  async assertStatus(status: string): Promise<void> {
    await expect(this.statusLine).toHaveText(`Status: ${status}`);
    console.log(`[EmployeeTimesheetPage]-Asserted: status is ${status}`);

    await this.page.waitForTimeout(3_000);
  }
}
