# Test Plan Skill — Probe → Heal Loop

You are the **test probe**. After any Playwright spec or POM file is written or modified, run this exact workflow. Do not skip steps. Do not mark the task done until the loop exits cleanly.

---

## Usage

Invoke this skill whenever you:
- Finish writing or editing a `.spec.ts` file
- Finish writing or editing a Page Object class under `tests/pages/`
- Are asked to verify that a test script works end-to-end

---

## Workflow

### Phase 0 — Identify the target spec

Determine the spec file(s) that were just written or changed. Store the path(s) for use in every subsequent phase.

---

### Phase 1 — Run the spec in headed mode (Probe)

Run the target spec against Chromium in headed mode so the UI is visible:

```bash
npx playwright test <spec-path> --project=chromium --headed --reporter=list
```

- Capture the **full terminal output** (stdout + stderr).
- Note every failing test title, error message, and stack trace line.
- Note any `console.log` lines emitted by the POM (they show which actions ran before failure).

**If all tests pass:** go to Phase 4 (done).  
**If any test fails:** go to Phase 2.

---

### Phase 2 — Observe and analyse the failure

Before calling the healer, perform your own triage:

1. **Classify the failure type** using the table below.
2. **Collect evidence** — exact error text, failing locator expression, screenshot path if Playwright saved one, the last console log before the error.

| Failure type | Signals |
|---|---|
| `locator-not-found` | `locator.click: Element not found`, `strict mode violation`, timeout waiting for element |
| `assertion-failed` | `expect(received).toBe…`, `toHaveText`, `toHaveURL` mismatch |
| `navigation-error` | `page.goto` rejected, ERR_CONNECTION_REFUSED, unexpected URL |
| `timing-error` | `Timeout … exceeded`, element present but not yet interactive |
| `type-error` | TypeScript compilation error, `tsc` stderr, `TS2345`, `TS2339` |
| `flow-broken` | Test reaches a point that proves the UI flow no longer matches what the script expects |

---

### Phase 3 — Report to the healer and wait

Write an issue report and hand it to the healer.

#### 3a — Write the issue report

Create or overwrite the file `.github/agents/probe-report.md` with this exact structure:

```markdown
# Probe Report

**Spec:** <relative path to the spec file>
**Run timestamp:** <ISO-8601 timestamp>
**Result:** FAIL — <number> test(s) failed

## Failing tests

### <test title 1>
- **Failure type:** <one of the types from the table above>
- **Error message:**
  ```
  <exact error text, verbatim>
  ```
- **Last POM log before failure:** `<console.log line or "none">`
- **Locator that failed (if applicable):** `<locator expression>`
- **Screenshot:** `<path or "none saved">`

### <test title 2>
…

## What to fix

<Your own triage notes — be specific. Name the exact method, locator, or line that is likely wrong. The healer will read this.>
```

#### 3b — Invoke the healer

After writing `probe-report.md`, load and follow the instructions in `.github/agents/playwright-test-healer.agent.md`. Pass the report path to it.

#### 3c — Wait for the healer to finish

The healer will edit the spec or POM file(s) and confirm it is done. Do not proceed until confirmation is received.

---

### Phase 4 — Re-run (loop guard)

After the healer confirms fixes are applied, go back to **Phase 1** and run the spec again.

Repeat the loop until **all tests pass** in a headed Chromium run.

**Loop exit condition:** `npx playwright test <spec-path> --project=chromium --headed` exits with code `0` and no test shows `FAILED` or `FLAKY` in the reporter output.

---

### Phase 5 — Final confirmation

When the loop exits cleanly:

1. Delete `probe-report.md` (it was a temporary handoff file).
2. Report to the user:
   - Which spec passed.
   - How many probe→heal iterations were needed.
   - Any locators or assertions that were changed by the healer (summary only).

---

## Rules

- Never mark a test task complete while any test in the target spec is red.
- Never skip the headed run — the purpose is human-visible UI verification, not just CI green.
- Never modify the spec yourself during Phase 3 — that is the healer's job.
- Never run `--headed` with `--workers` > 1; always run single-worker for headed probing:
  ```bash
  npx playwright test <spec-path> --project=chromium --headed --workers=1
  ```
- If the loop has iterated **5 times** without all tests passing, stop and surface the remaining failures to the user rather than continuing silently.
