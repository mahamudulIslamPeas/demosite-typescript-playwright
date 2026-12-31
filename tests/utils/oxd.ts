import { Locator, Page } from '@playwright/test';

// OrangeHRM's <label> elements are not associated with their controls, so getByLabel cannot work.

/**
 * @description Finds the form group that carries the given visible label.
 * @param {Page | Locator} scope - Page or container to search in
 * @param {string} label - Exact label text
 * @returns {Locator} The innermost labelled input group
 */
export function inputGroup(scope: Page | Locator, label: string): Locator {
  const page = 'goto' in scope ? scope : scope.page();
  return scope
    .locator('.oxd-input-group')
    .filter({ has: page.locator('.oxd-input-group__label-wrapper').getByText(label, { exact: true }) })
    .last();
}

/**
 * @description Picks an option from an OrangeHRM custom dropdown inside a labelled group.
 * @param {Locator} group - Group returned by inputGroup
 * @param {string} option - Exact option text
 * @returns {Promise<void>}
 */
export async function chooseOption(group: Locator, option: string): Promise<void> {
  await group.locator('.oxd-select-text').click();
  await group.page().getByRole('option', { name: option, exact: true }).click();
}

/**
 * @description Types into an OrangeHRM type-ahead and clicks the matching suggestion.
 * @param {Locator} group - Group returned by inputGroup
 * @param {string} query - Text to type
 * @param {string} [option] - Suggestion text to click; defaults to the query
 * @returns {Promise<void>}
 */
export async function chooseSuggestion(group: Locator, query: string, option = query): Promise<void> {
  await group.getByRole('textbox').fill(query);
  await group.page().getByRole('option').filter({ hasText: option }).first().click();
}
