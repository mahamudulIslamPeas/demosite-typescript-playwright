import { Locator, Page, expect } from '@playwright/test';
import { chooseOption, chooseSuggestion, inputGroup } from '../utils/oxd';

export class LeaveFormPage {
  /** @description Title of the Apply Leave or Assign Leave form */
  private readonly formHeading = this.page.getByRole('heading', { name: /^(Apply|Assign) Leave$/ });

  /** @description Employee Name type-ahead, present on Assign Leave only */
  private readonly employeeGroup = inputGroup(this.page, 'Employee Name');

  /** @description Leave Type dropdown */
  private readonly leaveTypeGroup = inputGroup(this.page, 'Leave Type');

  /** @description Leave balance read-out next to the leave type */
  private readonly balanceGroup = this.page.locator('.oxd-input-group').filter({ hasText: 'Leave Balance' });

  /** @description From Date input */
  private readonly fromDateInput = inputGroup(this.page, 'From Date').getByRole('textbox');

  /** @description To Date input and its validation message */
  private readonly toDateGroup = inputGroup(this.page, 'To Date');

  /** @description Duration dropdown, shown for single-day requests */
  private readonly durationGroup = inputGroup(this.page, 'Duration');

  /** @description Comments text area */
  private readonly commentsInput = inputGroup(this.page, 'Comments').getByRole('textbox');

  /** @description Apply or Assign submit button */
  private readonly submitButton = this.page.getByRole('button', { name: /^(Apply|Assign)$/ });

  /** @description Toast confirming the request was stored */
  private readonly savedToast = this.page.locator('.oxd-toast').filter({ hasText: 'Successfully Saved' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the Apply Leave form.
   * @returns {Promise<void>}
   */
  async gotoApply(): Promise<void> {
    await this.open('/web/index.php/leave/applyLeave');
    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the Assign Leave form.
   * @returns {Promise<void>}
   */
  async gotoAssign(): Promise<void> {
    await this.open('/web/index.php/leave/assignLeave');
    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the employee to assign leave to.
   * @param {string} firstName - Unique first name of the employee
   * @returns {Promise<void>}
   */
  async selectEmployee(firstName: string): Promise<void> {
    await chooseSuggestion(this.employeeGroup, firstName);
    console.log('[LeaveFormPage]-Selected the employee');

    await expect(this.employeeGroup.getByRole('textbox')).toHaveValue(new RegExp(firstName));
    console.log('[LeaveFormPage]-Asserted: employee input holds the employee');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks a leave type.
   * @param {string} name - Leave type name
   * @returns {Promise<void>}
   */
  async selectLeaveType(name: string): Promise<void> {
    await chooseOption(this.leaveTypeGroup, name);
    console.log(`[LeaveFormPage]-Selected leave type ${name}`);

    await expect(this.leaveTypeGroup).toContainText(name);
    console.log('[LeaveFormPage]-Asserted: leave type is selected');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Types the From and To dates; OrangeHRM copies From into To until To is set.
   * @param {string} from - Date in the instance's display format
   * @param {string} to - Date in the instance's display format
   * @returns {Promise<void>}
   */
  async setDates(from: string, to: string): Promise<void> {
    const toInput = this.toDateGroup.getByRole('textbox');
    await this.fromDateInput.fill(from);
    await this.fromDateInput.press('Tab');
    console.log(`[LeaveFormPage]-Filled From Date with ${from}`);

    await expect(toInput).toHaveValue(from);
    console.log('[LeaveFormPage]-Asserted: To Date followed From Date');

    await toInput.fill(to);
    await toInput.press('Tab');
    console.log(`[LeaveFormPage]-Filled To Date with ${to}`);

    await expect(toInput).toHaveValue(to);
    console.log('[LeaveFormPage]-Asserted: To Date holds the entered value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the duration of a single-day request.
   * @param {string} duration - Option text, e.g. "Half Day - Morning"
   * @returns {Promise<void>}
   */
  async selectDuration(duration: string): Promise<void> {
    const option = this.page.getByRole('option', { name: duration, exact: true });
    // The list can already be open (or close on a re-render), so toggle until the option shows.
    await expect(async () => {
      if (!(await option.isVisible())) {
        await this.durationGroup.locator('.oxd-select-text').click();
      }
      await option.click({ timeout: 3_000 });
    }).toPass({ timeout: 30_000 });
    console.log(`[LeaveFormPage]-Selected duration ${duration}`);

    await expect(this.durationGroup).toContainText(duration);
    console.log('[LeaveFormPage]-Asserted: duration is selected');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Types a comment on the request.
   * @param {string} comment - Comment text
   * @returns {Promise<void>}
   */
  async fillComment(comment: string): Promise<void> {
    await this.commentsInput.fill(comment);
    console.log('[LeaveFormPage]-Filled Comments');

    await expect(this.commentsInput).toHaveValue(comment);
    console.log('[LeaveFormPage]-Asserted: comment holds the entered value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Apply or Assign without expecting any particular outcome.
   * @returns {Promise<void>}
   */
  async submit(): Promise<void> {
    await this.submitButton.click();
    console.log('[LeaveFormPage]-Clicked the submit button');

    await expect(this.formHeading).toBeVisible();
    console.log('[LeaveFormPage]-Asserted: form is still displayed');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Submits a valid request and asserts it was saved.
   * @returns {Promise<void>}
   */
  async submitAndExpectSaved(): Promise<void> {
    await this.submitButton.click();
    console.log('[LeaveFormPage]-Clicked the submit button');

    await expect(this.savedToast).toBeVisible();
    console.log('[LeaveFormPage]-Asserted: "Successfully Saved" toast is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the validation message under the Employee Name field.
   * @param {string} message - Expected message
   * @returns {Promise<void>}
   */
  async assertEmployeeError(message: string): Promise<void> {
    await this.assertError(this.employeeGroup, message);
    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the validation message under the Leave Type field.
   * @param {string} message - Expected message
   * @returns {Promise<void>}
   */
  async assertLeaveTypeError(message: string): Promise<void> {
    await this.assertError(this.leaveTypeGroup, message);
    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the validation message under the To Date field.
   * @param {string} message - Expected message
   * @returns {Promise<void>}
   */
  async assertToDateError(message: string): Promise<void> {
    await this.assertError(this.toDateGroup, message);
    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the balance shown for the chosen type and dates.
   * @param {string} balance - e.g. "10.00 Day(s)"
   * @returns {Promise<void>}
   */
  async assertBalance(balance: string): Promise<void> {
    await expect(this.balanceGroup).toContainText(balance);
    console.log(`[LeaveFormPage]-Asserted: leave balance is ${balance}`);

    await this.page.waitForTimeout(3_000);
  }

  private async assertError(group: Locator, message: string): Promise<void> {
    await expect(group.locator('.oxd-input-field-error-message')).toHaveText(message);
    console.log(`[LeaveFormPage]-Asserted: field error reads "${message}"`);
  }

  private async open(path: string): Promise<void> {
    await this.page.goto(path);
    console.log(`[LeaveFormPage]-Navigated to ${path}`);

    await expect(this.formHeading).toBeVisible();
    console.log('[LeaveFormPage]-Asserted: form heading is visible');

    await expect(this.submitButton).toBeEnabled();
    console.log('[LeaveFormPage]-Asserted: submit button is enabled');
  }
}
