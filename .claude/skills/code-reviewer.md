# Code Reviewer Skill

Triggered automatically after any `.spec.ts` or POM file is written or edited. Review the file, classify every violation, and hand findings to the healer if any exist.

---

## Usage

Load this skill immediately after writing or editing any:
- `tests/**/*.spec.ts`
- `tests/pages/*.ts`
- `tests/fixtures/*.ts`
- `tests/utils/*.ts`

---

## Review Checklist

Scan the file against these rules in order. Record every violation.

### POM files (`tests/pages/`)
- [ ] Every locator is `private readonly`; each has a `@description` JSDoc
- [ ] Constructor takes `page: Page` only
- [ ] Every public method has `@description`, `@param`, `@returns` JSDoc
- [ ] `console.log('[ClassName]-…')` after every action
- [ ] `expect(…)` assert after every action (web-first assertions only)
- [ ] `console.log('[ClassName]-Asserted: …')` after every assertion
- [ ] Last statement of every public method is `await this.page.waitForTimeout(3_000)`
- [ ] No `expect()` returned or exposed to callers
- [ ] Locators follow the priority chain: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → `getByAltText` → `getByTitle` → `getByTestId` → CSS attr → stable ID → semantic class → relative XPath → absolute XPath (must have `// FRAGILE:` comment)

### Spec files (`tests/**/*.spec.ts`)
- [ ] No `expect()` directly in the test body — only POM method calls
- [ ] No raw locator calls (`page.getByRole`, `page.locator`, etc.) in the test body
- [ ] No `console.log` in the test body
- [ ] Test title starts with `Case:<module>-<Type><Number>`
- [ ] `{ tag: […] }` present with at least a module tag and a type tag (`@positive`, `@negative`, or `@edge`)
- [ ] No `test.only`

### All files
- [ ] No `any` without an explanatory comment
- [ ] No `// @ts-ignore` without an explanatory comment
- [ ] Import order: `@playwright/test` first, then local modules; no unused imports
- [ ] Async/await only — no `.then()` chains

---

## Output

**If no violations:** state "Review passed — no violations." and stop.

**If violations found:** write `.github/agents/review-report.md` using this format, then notify the healer:

```markdown
# Code Review Report

**File:** <relative path>
**Reviewed at:** <ISO-8601 timestamp>

## Violations

| # | Location (method / line) | Rule violated | Severity |
|---|---|---|---|
| 1 | `LoginPage.goto` | Missing `waitForTimeout(3_000)` at end of method | error |
| 2 | `login.spec.ts:14` | Raw `expect()` in test body | error |
| 3 | `LoginPage` locator `submitBtn` | No `@description` JSDoc | warning |

## Action required

Healer: fix every `error` row before the probe runs. Fix `warning` rows too unless the method is a stub.
```

Severity scale:
- `error` — will cause probe failure or violates a hard rule; must be fixed
- `warning` — style or convention gap; fix unless it is a known stub

After writing the report, hand control to `.github/agents/playwright-test-healer.agent.md`.
