# POM Structure Skill

You are a Playwright Page Object Model (POM) expert for this project. When writing, reviewing, or refactoring any Page Object class, follow every rule in this document exactly.

---

## Usage

Invoke this skill whenever you are:
- Creating a new Page Object class
- Reviewing or refactoring an existing Page Object class
- Deciding where logic belongs (spec vs. POM vs. utility)
- Setting up custom fixtures or test folder structure

---

## File & Naming Rules

- One class per file. File name matches the class name in PascalCase: `LoginPage.ts`, `CheckoutModal.ts`.
- All Page Object files live under `tests/pages/`. Sub-folders are allowed for large features: `tests/pages/checkout/CheckoutPage.ts`.
- Class name must end with `Page` for full pages or `Modal` / `Component` for reusable UI pieces.

---

## Class Structure — Mandatory Order

Every POM class must have exactly these four sections in this order. No other sections are allowed at the class level.

```
1. Private readonly locator declarations  (top of class body)
2. Constructor                            (takes only `page: Page`)
3. Action methods                         (public, one purpose each)
```

No class-level JSDoc block. No static members unless shared across all instances and documented with a reason comment.

---

## Section 1 — Locator Declarations

- Declare every locator as `private readonly`.
- Type is inferred from the Playwright `Locator` return — do not annotate it explicitly unless TypeScript cannot infer it.
- Each locator property must have a JSDoc comment with:
  - `@description` — what the element is and where it lives on the page
  - No `@param` or `@returns` on a property

```ts
/** @description Primary email input field in the login form */
private readonly emailInput = this.page.getByLabel('Email');

/** @description Password input field in the login form */
private readonly passwordInput = this.page.getByLabel('Password');

/** @description Submit button that triggers the authentication request */
private readonly submitButton = this.page.getByRole('button', { name: 'Log in' });

/** @description Error banner shown below the form on failed login */
private readonly errorBanner = this.page.getByRole('alert');
```

Follow the locator priority chain in `locator-scraper` skill when choosing selectors.

---

## Section 2 — Constructor

- Takes `private readonly page: Page` only. No other constructor arguments, ever.
- No body logic. Locator properties are already initialised as class fields.

```ts
constructor(private readonly page: Page) {}
```

---

## Section 3 — Action Methods

### Single-responsibility rule
Each method does exactly one thing: navigate, fill a field, click a button, submit a form, assert a state. Never combine a click and a navigation assertion in the same method unless the entire intent is "click and confirm navigation".

### JSDoc on every method
Every public method must carry a JSDoc block with:
- `@description` — what the method does and why
- `@param name type` — for every argument
- `@returns` — the return type and what it represents (`void`, `this`, or a value)

```ts
/**
 * @description Navigates the browser to the login page URL.
 * @returns {Promise<void>}
 */
async goto(): Promise<void> { … }

/**
 * @description Fills the email and password fields then clicks the submit button.
 * @param {string} email - The user's email address
 * @param {string} password - The user's plaintext password
 * @returns {Promise<void>}
 */
async login(email: string, password: string): Promise<void> { … }
```

### Console logging after every action
After every interaction (fill, click, navigate, select, check, scroll), emit a console log:

```ts
console.log('[LoginPage]-Filled email input with provided email');
console.log('[LoginPage]-Clicked submit button to initiate login');
console.log('[LoginPage]-Navigated to /login');
```

Format: `[ClassName]-{concise past-tense description of the action}`. Use the exact class name. Never abbreviate.

### Assertions belong in POM, never in spec files
Every assertion (`expect(…)`) must live inside a POM method. Spec files call POM methods — they do not contain `expect()` calls directly.

### Assert after every action
After each interaction, assert every visible UI component that proves the action succeeded or the page is in the expected state. Assert:
- Visibility of key elements (`toBeVisible`)
- Clickability where relevant (`toBeEnabled`)
- URL or heading after navigation (`toHaveURL`, `toHaveText`)
- Input values after filling (`toHaveValue`)
- Any component that changes on the page

The goal is to catch regressions at the action level, not just at the end of a flow.

### Console log after every assertion
After each `expect(…)` call, log what was asserted:

```ts
await expect(this.emailInput).toBeVisible();
console.log('[LoginPage]-Asserted: email input is visible');

await expect(this.submitButton).toBeEnabled();
console.log('[LoginPage]-Asserted: submit button is enabled');
```

### Smart waits — no arbitrary waits inside action logic
Use Playwright's built-in waiting mechanisms inside action logic:
- `locator.waitFor({ state: 'visible' | 'hidden' | 'attached' | 'detached' })` for explicit readiness
- `expect(locator).toBeVisible()` already retries — do not add a manual wait before assertions
- `page.waitForURL(pattern)` after navigation
- Never use `page.waitForTimeout()` inside the body of an action method

### Mandatory 3-second pause at the end of every method
The last statement of every public action method must be:

```ts
await this.page.waitForTimeout(3_000);
```

This is an intentional project override of the global "no hard waits" rule. Its purpose is to slow headed runs down enough for a human reviewer to observe the UI state after each step. It is not a synchronisation mechanism — smart waits above handle that.

### Return types
- `Promise<void>` for all action/assertion methods
- `this` only for fluent-builder helpers
- Never return a raw `Locator` to callers

---

## Complete Annotated Example

```ts
import { Page, expect } from '@playwright/test';

export class LoginPage {
  /** @description Email address input in the sign-in form */
  private readonly emailInput = this.page.getByLabel('Email');

  /** @description Password input in the sign-in form */
  private readonly passwordInput = this.page.getByLabel('Password');

  /** @description Primary submit button that triggers authentication */
  private readonly submitButton = this.page.getByRole('button', { name: 'Log in' });

  /** @description Error alert shown when credentials are rejected */
  private readonly errorAlert = this.page.getByRole('alert');

  /** @description Page heading visible after a successful login redirect */
  private readonly dashboardHeading = this.page.getByRole('heading', { name: 'Dashboard' });

  constructor(private readonly page: Page) {}

  /**
   * @description Navigates to the login page and asserts all key form elements are ready.
   * @returns {Promise<void>}
   */
  async goto(): Promise<void> {
    await this.page.goto('/login');
    console.log('[LoginPage]-Navigated to /login');

    await expect(this.emailInput).toBeVisible();
    console.log('[LoginPage]-Asserted: email input is visible');

    await expect(this.passwordInput).toBeVisible();
    console.log('[LoginPage]-Asserted: password input is visible');

    await expect(this.submitButton).toBeVisible();
    console.log('[LoginPage]-Asserted: submit button is visible');

    await expect(this.submitButton).toBeEnabled();
    console.log('[LoginPage]-Asserted: submit button is enabled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills the email field with the given address.
   * @param {string} email - Valid email address string
   * @returns {Promise<void>}
   */
  async fillEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
    console.log('[LoginPage]-Filled email input');

    await expect(this.emailInput).toHaveValue(email);
    console.log('[LoginPage]-Asserted: email input contains the entered value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Fills the password field with the given value.
   * @param {string} password - Plaintext password string
   * @returns {Promise<void>}
   */
  async fillPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
    console.log('[LoginPage]-Filled password input');

    await expect(this.passwordInput).toHaveValue(password);
    console.log('[LoginPage]-Asserted: password input contains the entered value');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Clicks the submit button to trigger the login request.
   * @returns {Promise<void>}
   */
  async submitForm(): Promise<void> {
    await this.submitButton.click();
    console.log('[LoginPage]-Clicked submit button');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Performs a full login flow with the given credentials and asserts the
   *   dashboard is reachable. Use this in happy-path tests; use granular methods for
   *   negative-path tests.
   * @param {string} email - Registered user email
   * @param {string} password - Registered user password
   * @returns {Promise<void>}
   */
  async loginWithValidCredentials(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    console.log('[LoginPage]-Filled email input');

    await this.passwordInput.fill(password);
    console.log('[LoginPage]-Filled password input');

    await this.submitButton.click();
    console.log('[LoginPage]-Clicked submit button');

    await this.page.waitForURL('**/dashboard');
    console.log('[LoginPage]-URL changed to dashboard');

    await expect(this.dashboardHeading).toBeVisible();
    console.log('[LoginPage]-Asserted: dashboard heading is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the error alert is visible and contains the expected message.
   * @param {string} message - Exact error text expected in the alert
   * @returns {Promise<void>}
   */
  async assertErrorMessage(message: string): Promise<void> {
    await expect(this.errorAlert).toBeVisible();
    console.log('[LoginPage]-Asserted: error alert is visible');

    await expect(this.errorAlert).toHaveText(message);
    console.log(`[LoginPage]-Asserted: error alert contains "${message}"`);

    await this.page.waitForTimeout(3_000);
  }
}
```

---

## Test Folder Structure

```
tests/
  fixtures/
    auth.fixture.ts        ← custom fixture: authenticated page (login logic lives here)
  pages/
    LoginPage.ts
    DashboardPage.ts
    <FeatureName>Page.ts
  utils/
    retry.ts               ← retryUntilVisible(locator), retryUntilClickable(locator)
    modalAssertions.ts     ← assertModalOpen(modal, title), assertModalClosed(modal)
    <other shared helpers>
  <module-name>/           ← one folder per product module
    login/
      login.spec.ts        ← login flow tests (uses auth fixture)
    dashboard/
      dashboard.spec.ts
    checkout/
      checkout.spec.ts
```

Each module folder contains only specs for that feature. No page objects live inside module folders.

---

## Custom Fixture for Authentication

Login is never copy-pasted into spec files. It lives in `tests/fixtures/auth.fixture.ts` and is extended from `@playwright/test`.

```ts
// tests/fixtures/auth.fixture.ts
import { test as base, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

type AuthFixtures = {
  authenticatedPage: Page;
};

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginWithValidCredentials(
      process.env.TEST_EMAIL ?? 'user@example.com',
      process.env.TEST_PASSWORD ?? 'secret',
    );
    await use(page);
  },
});

export { expect } from '@playwright/test';
```

Specs that need an authenticated session import `test` from the fixture, not from `@playwright/test`:

```ts
import { test, expect } from '../fixtures/auth.fixture';
```

The dedicated login spec (`tests/login/login.spec.ts`) imports from `@playwright/test` directly — it tests the login flow itself, so it must not use the authenticated fixture.

---

## Test Case ID Convention

Every test title starts with a case ID followed by a human-readable description.

Format: `Case:<module>-<Type><Number> <description>`

- `<module>` — short module name, lowercase (e.g. `login`, `checkout`, `dashboard`)
- `<Type>` — `V` for valid/positive, `I` for invalid/negative, `E` for edge case
- `<Number>` — sequential within the spec file, padded to 2 digits

```ts
test('Case:login-V01 Login with valid credentials redirects to dashboard', async ({ authenticatedPage }) => { … });
test('Case:login-I01 Login with wrong password shows error alert', async ({ page }) => { … });
test('Case:login-I02 Login with empty email shows validation error', async ({ page }) => { … });
test('Case:login-E01 Login page renders correctly on mobile viewport', async ({ page }) => { … });
```

IDs must be unique within the whole test suite, not just within a single `describe` block.

---

## Test Tagging

Every test must carry one or more `@tag` annotations so the suite can be filtered by scope, priority, or type without editing files.

### Standard tag set

| Tag | When to apply |
|---|---|
| `@smoke` | Minimal happy-path coverage; run on every commit/PR |
| `@regression` | Full suite; run before a release |
| `@sanity` | Post-deploy checks on a live environment |
| `@login` / `@checkout` / `@dashboard` | Module/feature tag matching the folder name |
| `@positive` | Valid-input / happy-path test (`V` case ID) |
| `@negative` | Invalid-input / error-path test (`I` case ID) |
| `@edge` | Edge case or boundary test (`E` case ID) |
| `@slow` | Test that takes significantly longer than average |
| `@wip` | Work-in-progress — must not reach CI in a merged branch |

### How to apply tags

Use Playwright's `tag` option (array) on `test()` or `test.describe()`. Do not embed tags in the title string.

```ts
// Single test
test(
  'Case:login-V01 Login with valid credentials redirects to dashboard',
  { tag: ['@smoke', '@regression', '@login', '@positive'] },
  async ({ authenticatedPage }) => { … },
);

// Negative case
test(
  'Case:login-I01 Login with wrong password shows error alert',
  { tag: ['@regression', '@login', '@negative'] },
  async ({ page }) => { … },
);

// Entire describe block — tags apply to every test inside
test.describe('Checkout > Payment', () => {
  test.describe.configure({ tag: ['@regression', '@checkout'] });

  test('Case:checkout-V01 …', { tag: ['@smoke', '@positive'] }, async ({ page }) => { … });
  test('Case:checkout-I01 …', { tag: ['@negative'] },            async ({ page }) => { … });
});
```

### Filtering by tag at the CLI

```bash
# Only smoke tests
npx playwright test --grep "@smoke"

# Smoke AND login
npx playwright test --grep "(?=.*@smoke)(?=.*@login)"

# Exclude slow tests
npx playwright test --grep-invert "@slow"
```

### Rules
- Every test must have at least a module tag (`@login`, `@checkout`, etc.) and a type tag (`@positive`, `@negative`, or `@edge`).
- Every test that is part of the minimum viable suite must carry `@smoke`.
- Never ship a test tagged `@wip` to main — the tag is a local scratch marker only.
- Tags on a `describe` block are inherited by all tests inside it; add test-level tags only for tags that differ from the block.

---

## Utility Helpers (`tests/utils/`)

### retry.ts — element readiness helpers

```ts
import { Locator, expect } from '@playwright/test';

/**
 * @description Waits for a locator to become visible, retrying with Playwright's built-in
 *   retry logic. Use instead of arbitrary timeouts.
 * @param {Locator} locator - The element to wait for
 * @param {number} [timeout=10000] - Maximum wait time in milliseconds
 * @returns {Promise<void>}
 */
export async function retryUntilVisible(locator: Locator, timeout = 10_000): Promise<void> {
  await expect(locator).toBeVisible({ timeout });
}

/**
 * @description Waits for a locator to be enabled (clickable), retrying automatically.
 * @param {Locator} locator - The element to wait for
 * @param {number} [timeout=10000] - Maximum wait time in milliseconds
 * @returns {Promise<void>}
 */
export async function retryUntilClickable(locator: Locator, timeout = 10_000): Promise<void> {
  await expect(locator).toBeEnabled({ timeout });
}
```

### modalAssertions.ts — shared modal assertions

```ts
import { Locator, expect } from '@playwright/test';

/**
 * @description Asserts a modal is open and displays the expected title.
 * @param {Locator} modal - The dialog/modal locator
 * @param {string} title - Expected heading text inside the modal
 * @returns {Promise<void>}
 */
export async function assertModalOpen(modal: Locator, title: string): Promise<void> {
  await expect(modal).toBeVisible();
  await expect(modal.getByRole('heading')).toHaveText(title);
  console.log(`[modalAssertions]-Asserted: modal "${title}" is open`);
}

/**
 * @description Asserts a modal is no longer in the DOM or is hidden.
 * @param {Locator} modal - The dialog/modal locator
 * @returns {Promise<void>}
 */
export async function assertModalClosed(modal: Locator): Promise<void> {
  await expect(modal).toBeHidden();
  console.log('[modalAssertions]-Asserted: modal is closed');
}
```

---

## TypeScript Strictness Rules

- No `any`. If a type is genuinely unknown, use `unknown` and narrow it.
- No `// @ts-ignore` without a comment explaining what TypeScript cannot model and why.
- All method return types must be explicit: `Promise<void>`, `Promise<string>`, etc.
- All parameters must have explicit types — no inferred `any` from untyped call sites.
- Private locator properties use inferred `Locator` type (TypeScript infers it from `page.getByRole(…)`) — do not annotate them redundantly.

---

## What Not to Do

| Rule | Bad | Good |
|---|---|---|
| No `expect()` in spec files | `await expect(heading).toBeVisible()` in a `test()` body | Move to a POM assertion method |
| No hard waits inside action body | `await page.waitForTimeout(2000)` before a click | `await locator.waitFor({ state: 'visible' })` |
| No multi-purpose methods | `loginAndAssertDashboard()` that also checks the nav menu | Split into `login()` and `assertDashboardLoaded()` |
| No inline `console.log` in spec files | `console.log('filled the form')` in a spec | Log inside the POM method |
| No test-order dependency | A test that relies on state set by a previous test | Use `beforeEach` or fixtures |
| No class-level JSDoc | `/** Handles login interactions */` above the class | No class-level comment at all |
| No arbitrary timeouts for sync | `await page.waitForTimeout(500)` to wait for a spinner | `await spinner.waitFor({ state: 'hidden' })` |
