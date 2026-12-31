import { Page, expect } from '@playwright/test';
import { chooseSuggestion, inputGroup } from '../utils/oxd';

export class TrackerFormPage {
  /** @description Tracker name input */
  private readonly nameInput = inputGroup(this.page, 'Tracker Name').getByRole('textbox');

  /** @description Tracked employee group */
  private readonly employeeGroup = inputGroup(this.page, 'Employee Name');

  /** @description Reviewers multi-select group */
  private readonly reviewersGroup = inputGroup(this.page, 'Reviewers');

  /** @description Submit button of the form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Title of the list the form returns to */
  private readonly listHeading = this.page.getByRole('heading', { name: 'Performance Trackers', exact: true });

  constructor(private readonly page: Page) {}

  /**
   * @description Types the tracker name.
   * @param {string} name - Tracker name
   * @returns {Promise<void>}
   */
  async fillName(name: string): Promise<void> {
    await this.nameInput.fill(name);
    console.log('[TrackerFormPage]-Filled the tracker name');

    await expect(this.nameInput).toHaveValue(name);
    console.log('[TrackerFormPage]-Asserted: tracker name holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Picks the employee being tracked.
   * @param {string} query - Text to type
   * @param {string} fullName - Suggestion to click
   * @returns {Promise<void>}
   */
  async selectEmployee(query: string, fullName: string): Promise<void> {
    await chooseSuggestion(this.employeeGroup, query, fullName);
    console.log('[TrackerFormPage]-Picked the employee');

    await expect(this.employeeGroup.getByRole('textbox')).toHaveValue(new RegExp(query));
    console.log('[TrackerFormPage]-Asserted: employee is filled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Adds a reviewer to the tracker.
   * @param {string} query - Text to type
   * @param {string} fullName - Suggestion to click
   * @returns {Promise<void>}
   */
  async addReviewer(query: string, fullName: string): Promise<void> {
    await chooseSuggestion(this.reviewersGroup, query, fullName);
    console.log('[TrackerFormPage]-Added a reviewer');

    await expect(this.reviewersGroup).toContainText(query);
    console.log('[TrackerFormPage]-Asserted: reviewer chip is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Submits the form and returns to the list.
   * @returns {Promise<void>}
   */
  async save(): Promise<void> {
    await this.saveButton.click();
    console.log('[TrackerFormPage]-Clicked Save');

    await expect(this.listHeading).toBeVisible();
    console.log('[TrackerFormPage]-Asserted: returned to the tracker list');

    await this.page.waitForTimeout(3_000);
  }
}
