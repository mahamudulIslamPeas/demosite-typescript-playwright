import { Page, expect } from '@playwright/test';
import { chooseSuggestion, inputGroup } from '../utils/oxd';

export class ProjectReportPage {
  /** @description Project Name type-ahead of the report criteria */
  private readonly projectGroup = inputGroup(this.page, 'Project Name');

  /** @description Start of the report date range */
  private readonly fromInput = this.page.getByPlaceholder('From');

  /** @description End of the report date range */
  private readonly toInput = this.page.getByPlaceholder('To');

  /** @description Button that generates the report */
  private readonly viewButton = this.page.getByRole('button', { name: 'View' });

  /** @description Rows of the report grid */
  private readonly rows = this.page.locator('.oxd-report-table .rgRow');

  /** @description Total line below the report grid */
  private readonly totalDuration = this.page.getByText(/^\s*Total Duration \(Hours\):/);

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the report criteria, fills project and date range and runs the report.
   * @param {string} project - Project name
   * @param {string} from - Start date in the instance's display format
   * @param {string} to - End date in the instance's display format
   * @returns {Promise<void>}
   */
  async generate(project: string, from: string, to: string): Promise<void> {
    await this.page.goto('/web/index.php/time/displayProjectReportCriteria');
    console.log('[ProjectReportPage]-Navigated to Project Reports');

    await chooseSuggestion(this.projectGroup, project);
    console.log('[ProjectReportPage]-Selected the project');

    for (const [input, value] of [[this.toInput, to], [this.fromInput, from]] as const) {
      await input.fill(value);
      await input.press('Tab');
      console.log(`[ProjectReportPage]-Filled date ${value}`);

      await expect(input).toHaveValue(value);
      console.log(`[ProjectReportPage]-Asserted: date field holds ${value}`);
    }

    await this.viewButton.click();
    console.log('[ProjectReportPage]-Clicked View');

    await expect(this.totalDuration).toBeVisible();
    console.log('[ProjectReportPage]-Asserted: report is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the hours reported for an activity and the total.
   * @param {string} activity - Activity name
   * @param {string} hours - Hours as rendered, e.g. "8.00"
   * @returns {Promise<void>}
   */
  async assertActivityHours(activity: string, hours: string): Promise<void> {
    await expect(this.rows.filter({ hasText: activity })).toContainText(hours);
    console.log(`[ProjectReportPage]-Asserted: ${activity} shows ${hours} hours`);

    await expect(this.totalDuration).toContainText(hours);
    console.log(`[ProjectReportPage]-Asserted: total is ${hours} hours`);

    await this.page.waitForTimeout(3_000);
  }
}
