import { Page, expect } from '@playwright/test';
import { chooseSuggestion, inputGroup } from '../utils/oxd';
import { toUiDate } from '../utils/recPerfDate';

export class ReviewFormPage {
  /** @description Reviewed employee group */
  private readonly employeeGroup = inputGroup(this.page, 'Employee Name');

  /** @description Supervisor reviewer group */
  private readonly supervisorGroup = inputGroup(this.page, 'Supervisor Reviewer');

  /** @description Button that stores the review without starting it */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Button that stores and starts the review */
  private readonly activateButton = this.page.getByRole('button', { name: 'Activate' });

  /** @description Title of the management list the form returns to */
  private readonly listHeading = this.page.getByRole('heading', { name: 'Manage Performance Reviews' });

  constructor(private readonly page: Page) {}

  /**
   * @description Picks the employee to be reviewed.
   * @param {string} query - Text to type
   * @param {string} fullName - Suggestion to click
   * @returns {Promise<void>}
   */
  async selectEmployee(query: string, fullName: string): Promise<void> {
    await chooseSuggestion(this.employeeGroup, query, fullName);
    console.log('[ReviewFormPage]-Picked the employee');

    await expect(this.employeeGroup.getByRole('textbox')).toHaveValue(new RegExp(query));
    console.log('[ReviewFormPage]-Asserted: employee is filled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the supervisor who reviews.
   * @param {string} firstName - First name of the supervisor
   * @returns {Promise<void>}
   */
  async selectSupervisor(firstName: string): Promise<void> {
    await chooseSuggestion(this.supervisorGroup, firstName);
    console.log('[ReviewFormPage]-Picked the supervisor reviewer');

    await expect(this.supervisorGroup.getByRole('textbox')).toHaveValue(new RegExp(firstName));
    console.log('[ReviewFormPage]-Asserted: supervisor is filled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Types the review period and due date.
   * @param {string} from - Period start, yyyy-mm-dd
   * @param {string} to - Period end, yyyy-mm-dd
   * @param {string} due - Due date, yyyy-mm-dd
   * @returns {Promise<void>}
   */
  async fillDates(from: string, to: string, due: string): Promise<void> {
    await this.fillDate('Review Period Start Date', from);
    await this.fillDate('Review Period End Date', to);
    await this.fillDate('Due Date', due);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Stores the review and returns to the management list.
   * @returns {Promise<void>}
   */
  async save(): Promise<void> {
    await this.saveButton.click();
    console.log('[ReviewFormPage]-Clicked Save');

    await expect(this.listHeading).toBeVisible();
    console.log('[ReviewFormPage]-Asserted: returned to Manage Reviews');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks Activate.
   * @returns {Promise<void>}
   */
  async activate(): Promise<void> {
    await this.activateButton.click();
    console.log('[ReviewFormPage]-Clicked Activate');

    await expect(this.activateButton.or(this.listHeading).first()).toBeVisible();
    console.log('[ReviewFormPage]-Asserted: form or management list is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the activation was accepted and the form returned to Manage Reviews.
   * @returns {Promise<void>}
   */
  async assertActivated(): Promise<void> {
    await expect(this.listHeading).toBeVisible();
    console.log('[ReviewFormPage]-Asserted: returned to Manage Reviews');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the empty employee is flagged and no review was stored.
   * @returns {Promise<void>}
   */
  async assertEmployeeRequired(): Promise<void> {
    await expect(this.employeeGroup.getByText('Required', { exact: true })).toBeVisible();
    console.log('[ReviewFormPage]-Asserted: employee is Required');

    await expect(this.page).toHaveURL(/saveReview$/);
    console.log('[ReviewFormPage]-Asserted: review was not created');

    await this.page.waitForTimeout(3_000);
  }

  private async fillDate(label: string, isoDate: string): Promise<void> {
    const input = inputGroup(this.page, label).getByRole('textbox');
    const text = toUiDate(isoDate, (await input.getAttribute('placeholder')) ?? 'yyyy-dd-mm');
    await input.fill(text);
    await input.press('Tab');
    console.log(`[ReviewFormPage]-Filled ${label}`);

    await expect(input).toHaveValue(text);
    console.log(`[ReviewFormPage]-Asserted: ${label} holds the value`);
  }
}
