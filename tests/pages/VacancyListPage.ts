import { Page, expect } from '@playwright/test';

export class VacancyListPage {
  /** @description Title of the vacancy list */
  private readonly heading = this.page.getByRole('heading', { name: 'Vacancies' });

  /** @description Button that opens the new vacancy form */
  private readonly addButton = this.page.getByRole('button', { name: 'Add' });

  /** @description Title of the new vacancy form */
  private readonly addHeading = this.page.getByRole('heading', { name: 'Add Vacancy' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens the vacancy list.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/recruitment/viewJobVacancy');
    console.log('[VacancyListPage]-Navigated to the vacancy list');

    await expect(this.heading).toBeVisible();
    console.log('[VacancyListPage]-Asserted: Vacancies heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the vacancy list is on screen.
   * @returns {Promise<void>}
   */
  async assertLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
    console.log('[VacancyListPage]-Asserted: Vacancies heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens the new vacancy form.
   * @returns {Promise<void>}
   */
  async openAddForm(): Promise<void> {
    await this.addButton.click();
    console.log('[VacancyListPage]-Clicked Add');

    await expect(this.addHeading).toBeVisible();
    console.log('[VacancyListPage]-Asserted: Add Vacancy form is shown');

    await this.page.waitForTimeout(3_000);
  }
}
