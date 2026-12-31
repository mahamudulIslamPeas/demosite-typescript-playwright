import { Page, expect } from '@playwright/test';
import { chooseOption, chooseSuggestion, inputGroup } from '../utils/oxd';

export class LeaveEntitlementPage {
  /** @description Title of the Add Leave Entitlement form */
  private readonly formTitle = this.page.getByText('Add Leave Entitlement', { exact: true });

  /** @description Employee Name type-ahead */
  private readonly employeeGroup = inputGroup(this.page, 'Employee Name');

  /** @description Leave Type dropdown */
  private readonly leaveTypeGroup = inputGroup(this.page, 'Leave Type');

  /** @description Leave Period dropdown */
  private readonly leavePeriodGroup = inputGroup(this.page, 'Leave Period');

  /** @description Entitlement input and its validation message */
  private readonly entitlementGroup = inputGroup(this.page, 'Entitlement');

  /** @description Save button of the form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Toast confirming the entitlement was stored */
  private readonly savedToast = this.page.locator('.oxd-toast').filter({ hasText: 'Successfully Saved' });

  /** @description Rows of the Employee Entitlements list shown after saving */
  private readonly rows = this.page.locator('.oxd-table-body .oxd-table-card');

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the Add Leave Entitlement form.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/leave/addLeaveEntitlement');
    console.log('[LeaveEntitlementPage]-Navigated to Add Entitlements');

    await expect(this.formTitle).toBeVisible();
    console.log('[LeaveEntitlementPage]-Asserted: form title is visible');

    await expect(this.saveButton).toBeEnabled();
    console.log('[LeaveEntitlementPage]-Asserted: Save button is enabled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the employee and leave type of the entitlement.
   * @param {string} firstName - Unique first name of the employee
   * @param {string} leaveType - Leave type name
   * @returns {Promise<void>}
   */
  async selectEmployeeAndType(firstName: string, leaveType: string): Promise<void> {
    await chooseSuggestion(this.employeeGroup, firstName);
    console.log('[LeaveEntitlementPage]-Selected the employee');

    await chooseOption(this.leaveTypeGroup, leaveType);
    console.log('[LeaveEntitlementPage]-Selected the leave type');

    await expect(this.leaveTypeGroup).toContainText(leaveType);
    console.log('[LeaveEntitlementPage]-Asserted: leave type is selected');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the leave period that starts in the given year.
   * @param {number} year - Calendar year of the period start
   * @returns {Promise<void>}
   */
  async selectLeavePeriod(year: number): Promise<void> {
    await this.leavePeriodGroup.locator('.oxd-select-text').click();
    console.log('[LeaveEntitlementPage]-Opened the leave period list');

    await this.page.getByRole('option', { name: new RegExp(`^${year}-`) }).click();
    console.log('[LeaveEntitlementPage]-Selected the leave period');

    await expect(this.leavePeriodGroup).toContainText(String(year));
    console.log('[LeaveEntitlementPage]-Asserted: leave period is selected');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Types the number of entitled days.
   * @param {string} days - Value to type
   * @returns {Promise<void>}
   */
  async fillEntitlement(days: string): Promise<void> {
    const input = this.entitlementGroup.getByRole('textbox');
    await input.fill(days);
    console.log(`[LeaveEntitlementPage]-Filled Entitlement with ${days}`);

    await expect(input).toHaveValue(days);
    console.log('[LeaveEntitlementPage]-Asserted: entitlement holds the entered value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Save.
   * @returns {Promise<void>}
   */
  async save(): Promise<void> {
    await this.saveButton.click();
    console.log('[LeaveEntitlementPage]-Clicked Save');

    await expect(this.formTitle).toBeVisible();
    console.log('[LeaveEntitlementPage]-Asserted: form title is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the validation message of the Entitlement field and that nothing was saved.
   * @param {string} message - Expected message
   * @returns {Promise<void>}
   */
  async assertEntitlementError(message: string): Promise<void> {
    await expect(this.entitlementGroup.locator('.oxd-input-field-error-message')).toHaveText(message);
    console.log(`[LeaveEntitlementPage]-Asserted: field error reads "${message}"`);

    await expect(this.page).toHaveURL(/addLeaveEntitlement/);
    console.log('[LeaveEntitlementPage]-Asserted: still on the form');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the save succeeded and the new entitlement is listed.
   * @param {string} leaveType - Leave type name
   * @param {string} days - Entitlement as the table renders it
   * @returns {Promise<void>}
   */
  async assertSaved(leaveType: string, days: string): Promise<void> {
    await expect(this.savedToast).toBeVisible();
    console.log('[LeaveEntitlementPage]-Asserted: "Successfully Saved" toast is visible');

    await expect(this.rows.filter({ hasText: leaveType }).filter({ hasText: days })).toHaveCount(1);
    console.log('[LeaveEntitlementPage]-Asserted: entitlement is listed');

    await this.page.waitForTimeout(3_000);
  }
}
