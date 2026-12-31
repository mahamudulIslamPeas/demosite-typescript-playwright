import { Page, expect } from '@playwright/test';
import { inputGroup } from '../utils/oxd';

export class LocationsPage {
  /** @description Name field of the location search filter */
  private readonly nameFilter = inputGroup(this.page, 'Name').getByRole('textbox');

  /** @description Search button of the filter panel */
  private readonly searchButton = this.page.getByRole('button', { name: 'Search' });

  /** @description Data rows of the location table */
  private readonly rows = this.page.locator('.oxd-table-card');

  constructor(private readonly page: Page) {}

  /**
   * @description Searches by name and asserts the location is listed with its city and country.
   * @param {string} name - Location name
   * @param {string} city - Expected city
   * @param {string} country - Expected country
   * @returns {Promise<void>}
   */
  async assertLocationListed(name: string, city: string, country: string): Promise<void> {
    await expect(this.page).toHaveURL(/admin\/viewLocations/);
    console.log('[LocationsPage]-Asserted: on the Locations list');

    await this.nameFilter.fill(name);
    console.log('[LocationsPage]-Filled the name filter');

    await expect(this.nameFilter).toHaveValue(name);
    console.log('[LocationsPage]-Asserted: name filter holds the value');

    await this.searchButton.click();
    console.log('[LocationsPage]-Clicked Search');

    await expect(this.rows).toHaveCount(1);
    console.log('[LocationsPage]-Asserted: one location matches');

    for (const value of [name, city, country]) {
      await expect(this.rows.getByRole('cell', { name: value, exact: true })).toBeVisible();
      console.log(`[LocationsPage]-Asserted: row shows "${value}"`);
    }

    await this.page.waitForTimeout(3_000);
  }
}
