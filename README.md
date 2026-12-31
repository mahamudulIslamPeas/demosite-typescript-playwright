# demosite-typescript-playwright

End-to-end test suite for the [OrangeHRM open-source demo](https://opensource-demo.orangehrmlive.com) built with **Playwright Test** and **TypeScript**.

---

## Stack

| Tool | Version |
|---|---|
| Playwright Test | ^1.58 |
| TypeScript | strict mode |
| Node types | `@types/node` |
| Browsers | Chromium · Firefox · WebKit |

---

## Getting Started

```bash
# 1. Clone
git clone https://github.com/mahamudulIslamPeas/demosite-typescript-playwright.git
cd demosite-typescript-playwright

# 2. Install dependencies
npm install

# 3. Install browsers
npx playwright install

# 4. Configure environment
cp .env.example .env
# Fill in BASE_URL, ADMIN_USERNAME, ADMIN_PASSWORD
```

---

## Running Tests

```bash
# All browsers
npx playwright test

# Single spec
npx playwright test tests/example.spec.ts

# Headed (watch the browser)
npx playwright test --headed

# HTML report
npx playwright show-report

# UI mode (live debug)
npx playwright test --ui
```

> CI: set `CI=true`. The config enables 2 retries and single-worker mode automatically.

---

## Project Structure

```
tests/
  fixtures/       # Custom fixtures (auth.fixture.ts, etc.)
  pages/          # Page Object classes — one file per page, PascalCase
  utils/          # Shared helpers (retry.ts, modalAssertions.ts, etc.)
  <module>/       # One folder per product module, specs inside
.claude/
  skills/         # Skill instructions loaded by Claude Code on demand
    locator-scraper.md
    pom-structure.md
    code-reviewer.md
    test-plan.md
.github/
  agents/
    playwright-test-healer.agent.md   # Auto-healer agent
```

---

## Authoring Workflow

Every time a spec or POM file is written or edited, Claude Code runs an automated pipeline:

```
write / edit script
        ↓
  code-reviewer       static analysis against all project rules
        ↓ violations?
     healer           fixes the code, hands back to reviewer
        ↓ clean
   test-plan probe    runs spec in headed Chromium
        ↓ failures?
     healer           fixes the code, hands back to probe
        ↓ green
       done
```

Skills and rules are documented in `.claude/skills/` and `CLAUDE.md`.

---

## Environment Variables

| Variable | Description |
|---|---|
| `BASE_URL` | Target site root URL |
| `ADMIN_USERNAME` | Admin login username |
| `ADMIN_PASSWORD` | Admin login password |

Copy `.env.example` → `.env` and fill in the values. Never commit `.env`.
