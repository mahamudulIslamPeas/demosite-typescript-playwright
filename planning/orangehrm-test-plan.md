# OrangeHRM Test Plan

**Application:** OrangeHRM Demo  
**URL:** https://opensource-demo.orangehrmlive.com/web/index.php/auth/login  
**Prepared by:** QA Team  
**Date:** 2026-12-31  
**Version:** 1.0

---

## 1. Objective

Validate functional correctness, usability, and edge-case resilience of the OrangeHRM open-source HR management system across all major modules. Tests cover happy paths, negative scenarios, boundary conditions, and security-related input validation.

---

## 2. Scope

### In Scope
| Module | Description |
|---|---|
| Authentication | Login, logout, password reset, session handling |
| Dashboard | Widgets, quick launch, navigation |
| Admin | User management, job titles, pay grades, employment status, organization structure |
| PIM | Employee records, personal details, contact info, emergency contacts, job details |
| Leave | Leave types, entitlements, apply/approve/reject, leave calendar |
| Time & Attendance | Timesheets, attendance records, project info |
| Recruitment | Job vacancies, candidates, interview stages |
| Performance | KPIs, review cycles, trackers |
| My Info | Self-service profile updates |
| Directory | Employee directory search and filter |

### Out of Scope
- Backend API performance benchmarking  
- Database-level validation  
- Third-party integration testing  
- Load / stress testing

---

## 3. Test Environment

| Item | Value |
|---|---|
| URL | https://opensource-demo.orangehrmlive.com |
| Admin username | Admin |
| Admin password | admin123 |
| Browsers | Chromium, Firefox, WebKit |
| Test framework | Playwright Test (TypeScript) |
| OS | Windows 11 |

---

## 4. Test Approach

- **Functional Testing** — verify each feature behaves as specified  
- **Negative Testing** — submit invalid data and verify appropriate error messages  
- **Boundary Testing** — test field limits (empty, max-length, special characters)  
- **UI/UX Testing** — verify navigation, page titles, responsive layout  
- **Security Input Testing** — SQL injection and XSS strings in form fields  
- **Session Testing** — session expiry, back-button after logout

---

## 5. Test Modules & Case Counts

| Module File | Test Cases | Priority |
|---|---|---|
| [TC-AUTH.md](../docs/test-cases/TC-AUTH.md) | 20 | P1 |
| [TC-DASHBOARD.md](../docs/test-cases/TC-DASHBOARD.md) | 10 | P2 |
| [TC-ADMIN.md](../docs/test-cases/TC-ADMIN.md) | 25 | P1 |
| [TC-PIM.md](../docs/test-cases/TC-PIM.md) | 25 | P1 |
| [TC-LEAVE.md](../docs/test-cases/TC-LEAVE.md) | 20 | P1 |
| [TC-TIME.md](../docs/test-cases/TC-TIME.md) | 15 | P2 |
| [TC-RECRUITMENT.md](../docs/test-cases/TC-RECRUITMENT.md) | 15 | P2 |
| [TC-PERFORMANCE.md](../docs/test-cases/TC-PERFORMANCE.md) | 10 | P3 |
| **Total** | **140** | |

---

## 6. Entry & Exit Criteria

### Entry Criteria
- Application is accessible at the demo URL  
- Admin credentials are valid  
- All test environments are configured  
- Test cases are reviewed and approved

### Exit Criteria
- All P1 test cases executed  
- Zero open P1 defects  
- Less than 5% of P2 cases failing  
- Test summary report generated

---

## 7. Test Execution Flow

```
Login → Dashboard → Admin Module → PIM Module → Leave Module
     ↓
Time Module → Recruitment Module → Performance Module → Logout
```

---

## 8. Defect Severity Levels

| Severity | Description |
|---|---|
| Critical | System crash, data loss, cannot proceed |
| High | Major feature broken, no workaround |
| Medium | Feature partially broken, workaround exists |
| Low | Minor UI issue, cosmetic bug |

---

## 9. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Demo site reset between sessions | Re-seed data before test run; use unique identifiers |
| Shared demo data modified by other users | Use unique test data names with timestamps |
| Flaky SPA navigation | Add explicit wait conditions in Playwright scripts |
| Session expiry during long test runs | Re-login fixture in beforeEach hooks |

---

## 10. Test Case Status Legend

| Status | Meaning |
|---|---|
| Not Tested | Test case written, not yet executed |
| Pass | Test executed; actual result matches expected |
| Fail | Test executed; actual result differs from expected |
| Blocked | Cannot execute — dependency or environment issue |
| Skipped | Intentionally skipped for this cycle |

## 11. Automation Status Legend

| Automation Status | Meaning |
|---|---|
| Not Automated | Manual test only |
| Automated | Playwright script exists and passes |
| In Progress | Automation script being written |
| Planned | Scheduled for a future sprint |
