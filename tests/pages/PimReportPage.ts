import { Page, expect } from '@playwright/test';
import { chooseOption, inputGroup } from '../utils/oxd';

export class PimReportPage {
  /** @description PIM entry of the sidebar menu */
  private readonly pimMenuLink = this.page.getByRole('link', { name: 'PIM' });

  /** @description Reports entry of the PIM top menu */
  private readonly reportsMenuLink = this.page.getByRole('link', { name: 'Reports' });

  /** @description Title of the report list */
  private readonly listHeading = this.page.getByRole('heading', { name: 'Employee Reports' });

  /** @description Add button of the report list */
  private readonly addButton = this.page.getByRole('button', { name: 'Add' });

  /** @description Report Name input of the report form */
  private readonly nameInput = this.page.getByPlaceholder('Type here ...');

  /** @description Selection Criteria dropdown group */
  private readonly criteriaGroup = inputGroup(this.page, 'Selection Criteria');

  /** @description Button adding the chosen selection criterion */
  private readonly addCriterionButton = this.page.locator('.orangehrm-report-icon').first();

  /** @description Type-ahead of the Employee Name criterion */
  private readonly criterionNameInput = this.page.getByPlaceholder('Type for hints...');

  /** @description Display field group dropdown */
  private readonly fieldGroup = inputGroup(this.page, 'Select Display Field Group');

  /** @description Display field dropdown */
  private readonly fieldSelect = inputGroup(this.page, 'Select Display Field');

  /** @description Button adding the chosen display field */
  private readonly addFieldButton = this.page.locator('.orangehrm-report-icon').last();

  /** @description Save button of the report form */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Toast notification shown after an operation */
  private readonly toast = this.page.locator('.oxd-toast');

  /** @description Rows of the report list */
  private readonly listRows = this.page.locator('.oxd-table-body .oxd-table-card');

  /** @description Column headers of the generated report grid */
  private readonly reportHeaders = this.page.locator('.rgHeaderCell');

  /** @description Data cells of the generated report grid */
  private readonly reportCells = this.page.locator('.rgCell');

  constructor(private readonly page: Page) {}

  /**
   * @description Navigates PIM > Reports to the Employee Reports list.
   * @returns {Promise<void>}
   */
  async openFromMenu(): Promise<void> {
    await this.pimMenuLink.click();
    console.log('[PimReportPage]-Clicked PIM');

    await expect(this.page).toHaveURL(/\/pim\//);
    console.log('[PimReportPage]-Asserted: PIM module is open');

    await this.reportsMenuLink.click();
    console.log('[PimReportPage]-Clicked Reports');

    await expect(this.listHeading).toBeVisible();
    console.log('[PimReportPage]-Asserted: Employee Reports list is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the Add Report form.
   * @returns {Promise<void>}
   */
  async openAddForm(): Promise<void> {
    await this.addButton.click();
    console.log('[PimReportPage]-Clicked Add');

    await expect(this.nameInput).toBeVisible();
    console.log('[PimReportPage]-Asserted: report form is open');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Enters the report name.
   * @param {string} name - Unique report name
   * @returns {Promise<void>}
   */
  async fillName(name: string): Promise<void> {
    await this.nameInput.fill(name);
    console.log('[PimReportPage]-Filled report name');

    await expect(this.nameInput).toHaveValue(name);
    console.log('[PimReportPage]-Asserted: report name holds the value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Limits the report to one employee.
   * @param {string} fullName - Employee to select
   * @returns {Promise<void>}
   */
  async addEmployeeCriterion(fullName: string): Promise<void> {
    await chooseOption(this.criteriaGroup, 'Employee Name');
    console.log('[PimReportPage]-Selected the Employee Name criterion');

    await expect(this.criteriaGroup.locator('.oxd-select-text-input')).toHaveText('Employee Name');
    console.log('[PimReportPage]-Asserted: criterion dropdown shows Employee Name');

    await this.addCriterionButton.click();
    console.log('[PimReportPage]-Added the criterion');

    await expect(this.criterionNameInput).toBeVisible();
    console.log('[PimReportPage]-Asserted: employee type-ahead is shown');

    await this.criterionNameInput.fill(fullName.split(' ')[0]);
    console.log('[PimReportPage]-Typed the employee name');

    await this.page.getByRole('option').filter({ hasText: fullName.split(' ')[0] }).click();
    console.log('[PimReportPage]-Picked the employee');

    await expect(this.criterionNameInput).toHaveValue(new RegExp(fullName.split(' ')[0]));
    console.log('[PimReportPage]-Asserted: employee criterion holds the name');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Adds one display field to the report.
   * @param {string} group - Field group, e.g. Personal
   * @param {string} field - Field name
   * @returns {Promise<void>}
   */
  async addDisplayField(group: string, field: string): Promise<void> {
    await chooseOption(this.fieldGroup, group);
    console.log('[PimReportPage]-Selected the field group');

    await expect(this.fieldGroup.locator('.oxd-select-text-input')).toHaveText(group);
    console.log(`[PimReportPage]-Asserted: field group shows "${group}"`);

    await chooseOption(this.fieldSelect, field);
    console.log('[PimReportPage]-Selected the field');

    await expect(this.fieldSelect.locator('.oxd-select-text-input')).toHaveText(field);
    console.log(`[PimReportPage]-Asserted: display field shows "${field}"`);

    await this.addFieldButton.click();
    console.log('[PimReportPage]-Added the display field');

    await expect(this.page.getByText(field)).toBeVisible();
    console.log(`[PimReportPage]-Asserted: "${field}" is listed as a display field`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Saves a valid report.
   * @returns {Promise<void>}
   */
  async saveSuccessfully(): Promise<void> {
    await this.saveButton.click();
    console.log('[PimReportPage]-Clicked Save');

    await expect(this.page).toHaveURL(/\/pim\/displayPredefinedReport\/\d+/);
    console.log('[PimReportPage]-Asserted: saved report is displayed');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Saves without display fields and verifies the report is refused.
   * @returns {Promise<void>}
   */
  async saveAndAssertFieldRequired(): Promise<void> {
    await this.saveButton.click();
    console.log('[PimReportPage]-Clicked Save');

    await expect(this.toast).toContainText('At least one display field should be added');
    console.log('[PimReportPage]-Asserted: missing display field warning is shown');

    await expect(this.page).toHaveURL(/\/pim\/definePredefinedReport/);
    console.log('[PimReportPage]-Asserted: still on the report form');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Runs a saved report from the report list.
   * @param {string} name - Report name
   * @returns {Promise<void>}
   */
  async run(name: string): Promise<void> {
    await this.page.goto('/web/index.php/pim/viewDefinedPredefinedReports');
    console.log('[PimReportPage]-Returned to the report list');

    await this.listRows
      .filter({ hasText: name })
      .getByRole('button')
      .filter({ has: this.page.locator('.bi-file-text-fill') })
      .click();
    console.log('[PimReportPage]-Clicked run on the report');

    await expect(this.page.getByRole('heading', { name })).toBeVisible();
    console.log('[PimReportPage]-Asserted: report title is shown');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Verifies the report grid shows the column and the value.
   * @param {string} column - Column header
   * @param {string} value - Cell value
   * @returns {Promise<void>}
   */
  async assertReportData(column: string, value: string): Promise<void> {
    await expect(this.reportHeaders.filter({ hasText: column })).toBeVisible();
    console.log(`[PimReportPage]-Asserted: column "${column}" is shown`);

    await expect(this.reportCells.filter({ hasText: value })).toBeVisible();
    console.log('[PimReportPage]-Asserted: report row holds the employee data');

    await this.page.waitForTimeout(3_000);
  }
}
