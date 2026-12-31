import { Page, expect } from '@playwright/test';
import { inputGroup } from '../utils/oxd';

export class CorporateBrandingPage {
  /** @description Corporate Branding heading */
  private readonly heading = this.page.getByRole('heading', { name: 'Corporate Branding' });

  /** @description Colour swatches of the theme */
  private readonly colorSwatches = this.page.locator('.oxd-color-input-preview');

  /** @description Publish button (never clicked: it would change the shared theme) */
  private readonly publishButton = this.page.getByRole('button', { name: 'Publish' });

  /** @description Preview button */
  private readonly previewButton = this.page.getByRole('button', { name: 'Preview' });

  constructor(private readonly page: Page) {}

  /**
   * @description Asserts the theme colour options, image uploads and actions are present.
   * @returns {Promise<void>}
   */
  async assertThemeOptionsLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
    console.log('[CorporateBrandingPage]-Asserted: heading is visible');

    const colors = [
      'Primary Color',
      'Secondary Color',
      'Primary Font Color',
      'Secondary Font Color',
      'Primary Gradient Color 1',
      'Primary Gradient Color 2',
    ];
    for (const color of colors) {
      await expect(this.page.getByText(color, { exact: true })).toBeVisible();
      console.log(`[CorporateBrandingPage]-Asserted: ${color} option is visible`);
    }

    await expect(this.colorSwatches).toHaveCount(colors.length);
    console.log('[CorporateBrandingPage]-Asserted: each colour has a swatch');

    for (const image of ['Client Logo', 'Client Banner', 'Login Banner']) {
      await expect(inputGroup(this.page, image)).toBeVisible();
      console.log(`[CorporateBrandingPage]-Asserted: ${image} upload is visible`);
    }

    await expect(this.previewButton).toBeEnabled();
    console.log('[CorporateBrandingPage]-Asserted: Preview button is enabled');

    await expect(this.publishButton).toBeEnabled();
    console.log('[CorporateBrandingPage]-Asserted: Publish button is enabled');

    await this.page.waitForTimeout(3_000);
  }
}
