# Locator Scraper Skill

You are a Playwright locator expert. When asked to scrape, pick, suggest, or generate locators for DOM elements, follow this exact priority chain and global conventions below.

---

## Priority Chain (highest → lowest)

### PRIORITY 1 — Playwright Built-in Semantic Locators
These are **always preferred** because they are resilient to DOM restructuring, reflect accessibility, and are Playwright's own recommendation.

Evaluate in this sub-order:

| Method | Use when | Example |
|---|---|---|
| `getByRole` | Element has an ARIA role (button, link, heading, checkbox, textbox, combobox, listitem, tab, dialog…) | `page.getByRole('button', { name: 'Submit' })` |
| `getByLabel` | Form field associated with a `<label>` | `page.getByLabel('Email address')` |
| `getByPlaceholder` | Input with a `placeholder` attribute | `page.getByPlaceholder('Search…')` |
| `getByText` | Non-interactive element identified by visible text | `page.getByText('Welcome back')` |
| `getByAltText` | `<img>` with an `alt` attribute | `page.getByAltText('Company logo')` |
| `getByTitle` | Element with a `title` attribute | `page.getByTitle('Close dialog')` |
| `getByTestId` | Element has `data-testid` / `data-test` / `data-cy` / `data-qa` attribute | `page.getByTestId('submit-btn')` |

**Rules:**
- Prefer `exact: true` when the text match must be exact to avoid false positives.
- Chain `.first()`, `.nth(n)`, or `.filter({ hasText: '…' })` when multiple matches exist — never rely on index alone without context.
- Use `locator.and(page.getByRole(…))` to narrow a locator rather than writing a complex CSS/XPath.

---

### PRIORITY 2 — CSS Selectors
Use CSS when no semantic locator uniquely identifies the element.

**Sub-order (most preferred first):**

1. **Attribute selector on a stable, semantic attribute**
   ```
   [data-testid="login-form"]
   [aria-label="Close"]
   [name="username"]
   [type="submit"]
   [href="/dashboard"]
   ```

2. **ID selector** — only when the `id` is stable (not auto-generated like `id="ember123"`)
   ```
   #main-nav
   #search-input
   ```

3. **Class selector** — only when the class is semantic/stable (BEM, utility-last approach), not dynamically generated
   ```
   .btn-primary
   .nav__item--active
   ```

4. **Structural CSS** — element + attribute combination to add specificity without over-specifying hierarchy
   ```
   input[type="email"]
   button[aria-disabled="false"]
   form.login-form > button[type="submit"]
   ```

5. **Pseudo-selectors as tie-breakers**
   ```
   li:nth-child(2) > a
   .menu-item:last-child
   ```

**CSS Rules:**
- Never select on styles (`color`, `font-size`) or layout classes (`col-md-6`, `flex`).
- Avoid deeply nested descendant chains (more than 3 levels signals a fragile locator).
- Prefer `>` (direct child) over ` ` (descendant) when the hierarchy is clear.
- Avoid `:nth-child` without a stable parent context.

---

### PRIORITY 3 — XPath
Use XPath only when CSS cannot express the selection (e.g., selecting a parent by child content, or text-based ancestor traversal).

**Sub-order (most preferred first):**

1. **Relative XPath with text or attribute**
   ```
   //button[normalize-space()='Sign in']
   //input[@placeholder='Search']
   //a[contains(@href, '/profile')]
   //label[text()='Remember me']/following-sibling::input
   ```

2. **Relative XPath with axis traversal** (parent/sibling/ancestor)
   ```
   //span[text()='Price']/ancestor::tr
   //td[contains(text(),'John')]/following-sibling::td[1]
   //div[@class='card']//button[contains(@class,'submit')]
   ```

3. **Relative XPath with index** — allowed only when positional identity is semantically correct
   ```
   (//table[@id='results']//tr)[3]
   (//input[@type='checkbox'])[2]
   ```

4. **⚠️ LOWEST PRIORITY — Absolute XPath** — use ONLY as a last resort when nothing else works; flag it in a comment
   ```
   /html/body/div[2]/main/section[1]/form/div[3]/input
   ```
   Add a comment when used:
   ```ts
   // FRAGILE: absolute XPath — replace with a semantic locator when a stable attribute is added
   page.locator('/html/body/div[2]/main/section[1]/form/div[3]/input')
   ```

---

## Global Conventions

### Naming
| Scope | Convention | Example |
|---|---|---|
| Page Object property | camelCase, noun + element type | `submitButton`, `emailInput`, `errorMessage` |
| Locator variable (inline) | camelCase, descriptive | `const loginBtn = page.getByRole('button', { name: 'Log in' })` |
| Reusable locator method | camelCase verb | `getProductCard(name: string)` |

### Stability Checklist
Before finalising a locator, verify:
- [ ] Does it survive a page reload?
- [ ] Does it survive minor copy changes? (avoid brittle exact-text matches on marketing copy)
- [ ] Does it uniquely identify **one** element? (run `locator.count()` mentally)
- [ ] Is the selector free of auto-generated IDs or hashed class names?
- [ ] Is the selector under 3 levels deep (CSS) / relative not absolute (XPath)?

### Scoping
Always scope locators to the smallest stable container to avoid ambiguity:

```ts
const modal = page.getByRole('dialog', { name: 'Confirm Delete' });
const confirmBtn = modal.getByRole('button', { name: 'Delete' }); // scoped, not global
```

### Waiting
Playwright locators are lazy; do not add manual waits. If you must wait for a state:

```ts
await locator.waitFor({ state: 'visible' });  // preferred over page.waitForSelector
```

---

## Locator Decision Flowchart

```
DOM element to locate
        │
        ▼
Has data-testid / data-test / data-cy / data-qa?
  YES → getByTestId(…)                                    [P1]
  NO  ↓
Has clear ARIA role + accessible name?
  YES → getByRole(role, { name: '…' })                   [P1]
  NO  ↓
Is it a form field with a <label>?
  YES → getByLabel('…')                                   [P1]
  NO  ↓
Has a placeholder?
  YES → getByPlaceholder('…')                             [P1]
  NO  ↓
Is it an image with alt text?
  YES → getByAltText('…')                                 [P1]
  NO  ↓
Has a title attribute?
  YES → getByTitle('…')                                   [P1]
  NO  ↓
Has stable visible text (non-interactive)?
  YES → getByText('…', { exact: true })                  [P1]
  NO  ↓
Has a stable semantic HTML attribute (name, type, href, aria-label)?
  YES → CSS attribute selector [attr="value"]             [P2]
  NO  ↓
Has a stable, non-generated ID?
  YES → CSS #id                                           [P2]
  NO  ↓
Has a stable semantic class (BEM / component-scoped)?
  YES → CSS .class (< 3 levels deep)                     [P2]
  NO  ↓
Needs parent/sibling/ancestor traversal by text?
  YES → Relative XPath with axis                         [P3]
  NO  ↓
Nothing else works?
  → Absolute XPath (flag as FRAGILE, plan to replace)    [P3-last]
```

---

## Usage

Invoke this skill whenever you are:
- Inspecting a DOM snippet and need to pick a locator
- Writing or reviewing Page Object Model classes
- Generating test code that selects elements
- Auditing existing locators for fragility

When given a DOM snippet, output locators **in priority order**, explain why each was chosen or skipped, and flag any fragile choices.
