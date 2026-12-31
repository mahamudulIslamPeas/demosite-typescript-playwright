import { Page, expect } from '@playwright/test';

export class ReviewListPage {
  /** @description Title of the administrator's review management list */
  private readonly manageHeading = this.page.getByRole('heading', { name: 'Manage Performance Reviews' });

  /** @description Title of the reviews the logged-in user has to evaluate */
  private readonly employeeHeading = this.page.getByRole('heading', { name: 'Employee Reviews' });

  /** @description Button that opens the new review form */
  private readonly addButton = this.page.getByRole('button', { name: 'Add' });

  /** @description Title of the new review form */
  private readonly addHeading = this.page.getByRole('heading', { name: 'Add Review' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens Manage Reviews.
   * @returns {Promise<void>}
   */
  async gotoManageReviews(): Promise<void> {
    await this.page.goto('/web/index.php/performance/searchPerformanceReview');
    console.log('[ReviewListPage]-Navigated to Manage Reviews');

    await expect(this.manageHeading).toBeVisible();
    console.log('[ReviewListPage]-Asserted: Manage Performance Reviews heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the Employee Reviews list.
   * @returns {Promise<void>}
   */
  async gotoEmployeeReviews(): Promise<void> {
    await this.page.goto('/web/index.php/performance/searchEvaluatePerformanceReview');
    console.log('[ReviewListPage]-Navigated to Employee Reviews');

    await expect(this.employeeHeading).toBeVisible();
    console.log('[ReviewListPage]-Asserted: Employee Reviews heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the new review form from Manage Reviews.
   * @returns {Promise<void>}
   */
  async openAddForm(): Promise<void> {
    await this.addButton.click();
    console.log('[ReviewListPage]-Clicked Add');

    await expect(this.addHeading).toBeVisible();
    console.log('[ReviewListPage]-Asserted: Add Review form is shown');

    await this.page.waitForTimeout(3_000);
  }
}
