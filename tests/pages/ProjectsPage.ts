import { Page, expect } from '@playwright/test';
import { chooseSuggestion, inputGroup } from '../utils/oxd';

export class ProjectsPage {
  /** @description Title of the project list */
  private readonly listHeading = this.page.getByRole('heading', { name: 'Projects' });

  /** @description Project type-ahead of the list filter */
  private readonly projectFilter = inputGroup(this.page, 'Project');

  /** @description Button that runs the list filter */
  private readonly searchButton = this.page.getByRole('button', { name: 'Search' });

  /** @description Add button: new project on the list, new activity on the edit page */
  private readonly addButton = this.page.getByRole('button', { name: /^\W*Add$/ });

  /** @description Rows of the project list or of the activity list */
  private readonly rows = this.page.locator('.oxd-table-body .oxd-table-card');

  /** @description Project Name input */
  private readonly nameInput = inputGroup(this.page, 'Name').getByRole('textbox');

  /** @description Customer Name type-ahead */
  private readonly customerGroup = inputGroup(this.page, 'Customer Name');

  /** @description Save button of the project form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Title of the edit page shown after saving a project */
  private readonly editHeading = this.page.getByRole('heading', { name: 'Edit Project' });

  /** @description Add Project Activity dialog */
  private readonly dialog = this.page.getByRole('dialog');

  /** @description Bulk delete button shown once a row is ticked */
  private readonly deleteSelectedButton = this.page.getByRole('button', { name: 'Delete Selected' });

  /** @description Confirmation button of the delete dialog */
  private readonly confirmDeleteButton = this.page.getByRole('button', { name: 'Yes, Delete' });

  /** @description Toast confirming an action */
  private readonly successToast = this.page.locator('.oxd-toast').filter({ hasText: 'Success' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens Project Info > Projects.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/time/viewProjects');
    console.log('[ProjectsPage]-Navigated to Projects');

    await expect(this.listHeading).toBeVisible();
    console.log('[ProjectsPage]-Asserted: Projects heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Creates a project for an existing customer.
   * @param {string} name - Project name
   * @param {string} customer - Customer name
   * @returns {Promise<void>}
   */
  async addProject(name: string, customer: string): Promise<void> {
    await this.addButton.click();
    console.log('[ProjectsPage]-Clicked Add');

    await this.nameInput.fill(name);
    console.log('[ProjectsPage]-Filled the project name');

    await chooseSuggestion(this.customerGroup, customer);
    console.log('[ProjectsPage]-Selected the customer');

    await expect(this.nameInput).toHaveValue(name);
    console.log('[ProjectsPage]-Asserted: name holds the entered value');

    await this.saveButton.click();
    console.log('[ProjectsPage]-Clicked Save');

    await expect(this.successToast).toBeVisible();
    await expect(this.editHeading).toBeVisible();
    console.log('[ProjectsPage]-Asserted: project saved and its edit page is open');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Filters the list by project name and asserts the matching row.
   * @param {string} project - Project name
   * @param {string} customer - Customer name expected in the row
   * @returns {Promise<void>}
   */
  async searchProject(project: string, customer: string): Promise<void> {
    await chooseSuggestion(this.projectFilter, project);
    console.log('[ProjectsPage]-Selected the project filter');

    await this.searchButton.click();
    console.log('[ProjectsPage]-Clicked Search');

    await expect(this.rows).toHaveCount(1);
    await expect(this.rows).toContainText(project);
    await expect(this.rows).toContainText(customer);
    console.log(`[ProjectsPage]-Asserted: "${project}" of "${customer}" is listed`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the single listed project for editing.
   * @returns {Promise<void>}
   */
  async openListedProject(): Promise<void> {
    await this.rows.locator('button:has(i.bi-pencil-fill)').click();
    console.log('[ProjectsPage]-Clicked the edit icon');

    await expect(this.editHeading).toBeVisible();
    console.log('[ProjectsPage]-Asserted: Edit Project is open');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Adds an activity to the open project.
   * @param {string} name - Activity name
   * @returns {Promise<void>}
   */
  async addActivity(name: string): Promise<void> {
    await this.addButton.click();
    console.log('[ProjectsPage]-Clicked Add Activity');

    await this.dialog.getByRole('textbox').fill(name);
    console.log('[ProjectsPage]-Filled the activity name');

    await this.dialog.getByRole('button', { name: 'Save' }).click();
    console.log('[ProjectsPage]-Clicked Save');

    await expect(this.successToast).toBeVisible();
    await expect(this.dialog).toBeHidden();
    console.log('[ProjectsPage]-Asserted: activity saved and dialog closed');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts an activity is listed under the open project.
   * @param {string} name - Activity name
   * @returns {Promise<void>}
   */
  async assertActivityListed(name: string): Promise<void> {
    await expect(this.rows.getByText(name, { exact: true })).toBeVisible();
    console.log(`[ProjectsPage]-Asserted: activity "${name}" is listed`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Ticks an activity, deletes it, confirms and asserts it is gone.
   * @param {string} name - Activity name
   * @returns {Promise<void>}
   */
  async deleteActivity(name: string): Promise<void> {
    const row = this.rows.filter({ has: this.page.getByText(name, { exact: true }) });
    await row.locator('.oxd-checkbox-input').click();
    console.log('[ProjectsPage]-Ticked the activity');

    await this.deleteSelectedButton.click();
    console.log('[ProjectsPage]-Clicked Delete Selected');

    await this.confirmDeleteButton.click();
    console.log('[ProjectsPage]-Confirmed the deletion');

    await expect(this.successToast.first()).toBeVisible();
    await expect(row).toHaveCount(0);
    console.log(`[ProjectsPage]-Asserted: activity "${name}" was removed`);

    await this.page.waitForTimeout(3_000);
  }
}
