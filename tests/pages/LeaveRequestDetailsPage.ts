import { Page, expect } from '@playwright/test';

export class LeaveRequestDetailsPage {
  /** @description Title of the leave request detail page */
  private readonly pageHeading = this.page.getByRole('heading', { name: 'Leave Request Details' });

  /** @description Single leave row of the request */
  private readonly leaveRow = this.page.locator('.oxd-table-body .oxd-table-card');

  /** @description Approve button of the leave row */
  private readonly approveButton = this.page.getByRole('button', { name: 'Approve' });

  /** @description Reject button of the leave row */
  private readonly rejectButton = this.page.getByRole('button', { name: 'Reject' });

  /** @description Button below the table that opens the request comments */
  private readonly commentsButton = this.page.getByRole('button', { name: 'Comments' });

  /** @description Comments dialog of the request */
  private readonly commentDialog = this.page.getByRole('dialog');

  /** @description Comment input inside the dialog */
  private readonly commentInput = this.page.getByRole('dialog').getByRole('textbox');

  /** @description Button that stores the comment */
  private readonly saveCommentButton = this.page.getByRole('dialog').getByRole('button', { name: 'Save' });

  /** @description Toast confirming an action */
  private readonly successToast = this.page.locator('.oxd-toast').filter({ hasText: 'Success' });

  constructor(private readonly page: Page) {}

  /**
   * @description Approves the pending leave.
   * @returns {Promise<void>}
   */
  async approve(): Promise<void> {
    await expect(this.pageHeading).toBeVisible();
    console.log('[LeaveRequestDetailsPage]-Asserted: detail page heading is visible');

    await this.approveButton.click();
    console.log('[LeaveRequestDetailsPage]-Clicked Approve');

    await expect(this.successToast).toBeVisible();
    console.log('[LeaveRequestDetailsPage]-Asserted: success toast is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Rejects the pending leave.
   * @returns {Promise<void>}
   */
  async reject(): Promise<void> {
    await expect(this.pageHeading).toBeVisible();
    console.log('[LeaveRequestDetailsPage]-Asserted: detail page heading is visible');

    await this.rejectButton.click();
    console.log('[LeaveRequestDetailsPage]-Clicked Reject');

    await expect(this.successToast).toBeVisible();
    console.log('[LeaveRequestDetailsPage]-Asserted: success toast is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Adds a comment to the request and checks it is listed in the dialog.
   * @param {string} comment - Comment text
   * @returns {Promise<void>}
   */
  async addComment(comment: string): Promise<void> {
    await this.commentsButton.click();
    console.log('[LeaveRequestDetailsPage]-Opened the comments dialog');

    await this.commentInput.fill(comment);
    console.log('[LeaveRequestDetailsPage]-Filled the comment');

    await this.saveCommentButton.click();
    console.log('[LeaveRequestDetailsPage]-Saved the comment');

    await expect(this.successToast.last()).toBeVisible();
    console.log('[LeaveRequestDetailsPage]-Asserted: success toast is visible');

    await this.page.reload();
    console.log('[LeaveRequestDetailsPage]-Reloaded the page');

    await this.commentsButton.click();
    console.log('[LeaveRequestDetailsPage]-Reopened the comments dialog');

    await expect(this.commentDialog).toContainText(comment);
    console.log('[LeaveRequestDetailsPage]-Asserted: comment was persisted');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the status of the leave row.
   * @param {string} status - Expected status text
   * @returns {Promise<void>}
   */
  async assertStatus(status: string): Promise<void> {
    await expect(this.leaveRow).toHaveCount(1);
    await expect(this.leaveRow.getByText(status, { exact: true })).toBeVisible();
    console.log(`[LeaveRequestDetailsPage]-Asserted: leave status is ${status}`);

    await this.page.waitForTimeout(3_000);
  }
}
