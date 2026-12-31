import { Page, expect } from '@playwright/test';
import { inputGroup } from '../utils/oxd';

export class LeaveTypesPage {
  /** @description Title of the Leave Types list */
  private readonly listHeading = this.page.getByRole('heading', { name: 'Leave Types' });

  /** @description "Name" column header of the list */
  private readonly nameColumn = this.page.getByRole('columnheader', { name: 'Name' });

  /** @description Rows of the leave type list */
  private readonly rows = this.page.locator('.oxd-table-body .oxd-table-card');

  /** @description Button that opens the Add Leave Type form */
  private readonly addButton = this.page.getByRole('button', { name: 'Add' });

  /** @description Title of the Add Leave Type form */
  private readonly addHeading = this.page.getByRole('heading', { name: 'Add Leave Type' });

  /** @description Name input of the form */
  private readonly nameInput = inputGroup(this.page, 'Name').getByRole('textbox');

  /** @description "No" choice of "Is Entitlement Situational?" */
  private readonly notSituationalRadio = this.page.getByRole('radio', { name: 'No' });

  /** @description Save button of the form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Toast confirming the leave type was stored */
  private readonly savedToast = this.page.locator('.oxd-toast').filter({ hasText: 'Successfully Saved' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens Configure > Leave Types.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/leave/leaveTypeList');
    console.log('[LeaveTypesPage]-Navigated to Leave Types');

    await expect(this.listHeading).toBeVisible();
    console.log('[LeaveTypesPage]-Asserted: list heading is visible');

    await expect(this.nameColumn).toBeVisible();
    console.log('[LeaveTypesPage]-Asserted: Name column is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the Add Leave Type form.
   * @returns {Promise<void>}
   */
  async openAddForm(): Promise<void> {
    await this.addButton.click();
    console.log('[LeaveTypesPage]-Clicked Add');

    await expect(this.addHeading).toBeVisible();
    console.log('[LeaveTypesPage]-Asserted: Add Leave Type form is open');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Creates a non-situational leave type, the form's default entitlement rule.
   * @param {string} name - Leave type name
   * @returns {Promise<void>}
   */
  async addLeaveType(name: string): Promise<void> {
    await this.nameInput.fill(name);
    console.log('[LeaveTypesPage]-Filled Name');

    await expect(this.notSituationalRadio).toBeChecked();
    console.log('[LeaveTypesPage]-Asserted: entitlement is not situational');

    await this.saveButton.click();
    console.log('[LeaveTypesPage]-Clicked Save');

    await expect(this.savedToast).toBeVisible();
    console.log('[LeaveTypesPage]-Asserted: "Successfully Saved" toast is visible');

    await expect(this.listHeading).toBeVisible();
    console.log('[LeaveTypesPage]-Asserted: back on the list');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts a leave type is listed exactly once.
   * @param {string} name - Leave type name
   * @returns {Promise<void>}
   */
  async assertListed(name: string): Promise<void> {
    await expect(this.rows.getByText(name, { exact: true })).toBeVisible();
    console.log(`[LeaveTypesPage]-Asserted: "${name}" is listed`);

    await this.page.waitForTimeout(3_000);
  }
}
