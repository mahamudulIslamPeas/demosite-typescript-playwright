import { Page, expect } from '@playwright/test';

export class CandidateListPage {
  /** @description Title of the candidate list */
  private readonly heading = this.page.getByRole('heading', { name: 'Candidates' });

  /** @description Button that opens the new candidate form */
  private readonly addButton = this.page.getByRole('button', { name: 'Add' });

  /** @description Title of the new candidate form */
  private readonly addHeading = this.page.getByRole('heading', { name: 'Add Candidate' });

  /** @description Rows of the candidate table */
  private readonly rows = this.page.getByRole('row');

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the candidate list.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/recruitment/viewCandidates');
    console.log('[CandidateListPage]-Navigated to the candidate list');

    await expect(this.heading).toBeVisible();
    console.log('[CandidateListPage]-Asserted: Candidates heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the new candidate form.
   * @returns {Promise<void>}
   */
  async openAddForm(): Promise<void> {
    await this.addButton.click();
    console.log('[CandidateListPage]-Clicked Add');

    await expect(this.addHeading).toBeVisible();
    console.log('[CandidateListPage]-Asserted: Add Candidate form is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens a candidate through the eye button of its row.
   * @param {string} name - Candidate name shown in the row
   * @returns {Promise<void>}
   */
  async openCandidate(name: string): Promise<void> {
    await this.rows.filter({ hasText: name }).locator('button:has(i.bi-eye-fill)').click();
    console.log(`[CandidateListPage]-Opened candidate ${name}`);

    await expect(this.page).toHaveURL(/addCandidate\/\d+/);
    console.log('[CandidateListPage]-Asserted: candidate record is open');

    await this.page.waitForTimeout(3_000);
  }
}
