# CLAUDE.md — demosite-typescript-playwright

Project rules for Claude Code. Read this before writing or editing any file.

---

## Stack

- **Framework:** Playwright Test (`@playwright/test` ^1.58)
- **Language:** TypeScript (strict mode)
- **Runtime types:** `@types/node`
- **Browsers:** Chromium, Firefox, WebKit (all three must stay green)
- **MCP:** `@playwright/mcp` connected — use it for live DOM inspection

---

## Skills

Load the matching skill before starting the task. Skills are the authoritative source for their domain — do not infer rules from this file.

| Skill | Load when |
|---|---|
| `locator-scraper` | Picking, generating, reviewing, or auditing any DOM locator |
| `pom-structure` | Writing, reviewing, or refactoring any Page Object class, spec file, fixture, or utility helper |
| `code-reviewer` | **Auto — triggered immediately after writing or editing any `.spec.ts` or POM file.** Reviews code against all project rules; writes `review-report.md` and notifies the healer on any violation |
| `test-plan` | **Auto — triggered after `code-reviewer` passes.** Runs the probe→heal loop in headed Chromium until the spec is green |

---

## Code Style

Rules not covered by any skill:

- No `any`, no `// @ts-ignore` without a comment explaining why TypeScript cannot model the case.
- No comments that restate what the code does — only add one when the WHY is non-obvious.
- Import order: `@playwright/test` first, then local modules. No unused imports.
- Never commit `test.only` — `forbidOnly` is enforced in CI.
- Never create a new file when editing an existing one fits the task.

---

## Running Tests

```bash
npx playwright test                              # all browsers
npx playwright test tests/example.spec.ts       # single spec
npx playwright test --headed                    # headed (debug)
npx playwright show-report                      # HTML report
npx playwright test --ui                        # UI mode
```

CI: set `CI=true`. The config handles retries (2) and single-worker mode automatically.

---

## Project Layout

```
.
├── CLAUDE.md
├── playwright.config.ts
├── tsconfig.json
├── package.json
├── .env                        ← secrets — never commit
├── .env.example                ← committed template
├── tests/
│   ├── fixtures/               ← custom fixtures (auth.fixture.ts, etc.)
│   ├── pages/                  ← Page Object classes (PascalCase, one per file)
│   ├── utils/                  ← shared helpers
│   ├── <module-name>/          ← one folder per product module, specs inside
│   ├── example.spec.ts
│   └── seed.spec.ts
├── .claude/
│   └── skills/
│       ├── locator-scraper.md
│       ├── pom-structure.md
│       ├── code-reviewer.md
│       └── test-plan.md
└── .github/
    └── agents/
        └── playwright-test-healer.agent.md
```
