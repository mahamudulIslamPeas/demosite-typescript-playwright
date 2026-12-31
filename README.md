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

## HTML Report

Playwright's built-in report is written to `playwright-report/` on every test run. It needs no build step.

```bash
# Open the last report in the browser
npx playwright show-report
```

---

## Allure Report

Every test run writes its raw results to `allure-results/`.

```bash
# Build the report
npx allure generate ./allure-results --clean -o ./allure-report

# Open it in the browser
npx allure open ./allure-report
```

> `--clean` clears the old report, not the old results. Delete `allure-results/` before a run if the report should cover that run only.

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

---

## Future Enhancements

The following are planned and not yet part of this repository:

- **API automation:** API test scripts will be introduced alongside the existing UI tests.
- **Load testing:** [K6](https://k6.io) load testing scripts will be introduced.

---

## Contributing

### 1. Create a fork

Open the [repository on GitHub](https://github.com/mahamudulIslamPeas/demosite-typescript-playwright) and click **Fork** (top right). This creates a copy under your own account.

### 2. Clone your fork

```bash
# Replace <your-username> with your GitHub username
git clone https://github.com/<your-username>/demosite-typescript-playwright.git
cd demosite-typescript-playwright

# Track the original repository so you can pull in new changes
git remote add upstream https://github.com/mahamudulIslamPeas/demosite-typescript-playwright.git
```

Then install and configure the project as described in [Getting Started](#getting-started) (steps 2–4).

### 3. Create a branch

```bash
git fetch upstream
git switch -c feature/<short-description> upstream/main
```

### 4. Make and check your changes

Follow the rules in `CLAUDE.md` and `.claude/skills/`:

- Page objects go in `tests/pages/`, specs in `tests/<module>/`
- Test titles start with `Case:<module>-<V|I|E><number>` and carry module and type tags
- Specs contain no locators or `expect()` calls; those belong in page objects

```bash
npx tsc --noEmit                        # type check
npx playwright test tests/<module>      # run the affected tests
```

### 5. Commit, push and open a pull request

```bash
git add <files>
git commit -m "test: describe your change"
git push -u origin feature/<short-description>
```

On GitHub, click **Compare & pull request** and target the `main` branch of the original repository. In the description, say what changed and which browsers you ran.

---

## Author

**Mahamudul Islam (Peas)**

<a href="mailto:mahamudulpeas@gmail.com">
  <img src="https://cdn.simpleicons.org/gmail" alt="Email via Gmail" width="32" height="32">
</a>
&nbsp;&nbsp;
<a href="https://www.linkedin.com/in/mahamudul-islam-38bba5183/">
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg" alt="LinkedIn profile" width="32" height="32">
</a>
&nbsp;&nbsp;
<a href="https://github.com/mahamudulIslamPeas">
  <img src="https://cdn.simpleicons.org/github/8957e5" alt="GitHub profile" width="32" height="32">
</a>
