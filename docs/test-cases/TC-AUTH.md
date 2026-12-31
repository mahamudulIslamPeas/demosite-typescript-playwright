# TC-AUTH — Authentication Test Cases

**Module:** Authentication (Login / Logout / Password Reset)  
**URL:** https://opensource-demo.orangehrmlive.com/web/index.php/auth/login  
**Preconditions:** Browser is open; application is accessible.

---

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-AUTH-001 | Successful login with valid Admin credentials | 1. Navigate to `/auth/login`<br>2. Enter username: `Admin`<br>3. Enter password: `admin123`<br>4. Click **Login** button | Not Tested | Planned |
| TC-AUTH-002 | Login redirects to Dashboard on success | 1. Complete TC-AUTH-001 steps<br>2. Observe the URL after login<br>3. Verify URL contains `/dashboard` | Not Tested | Planned |
| TC-AUTH-003 | Login fails with incorrect password | 1. Navigate to `/auth/login`<br>2. Enter username: `Admin`<br>3. Enter password: `wrongpassword`<br>4. Click **Login**<br>5. Verify error message is displayed | Not Tested | Not Automated |
| TC-AUTH-004 | Login fails with incorrect username | 1. Navigate to `/auth/login`<br>2. Enter username: `nonexistent_user`<br>3. Enter password: `admin123`<br>4. Click **Login**<br>5. Verify error message is displayed | Not Tested | Not Automated |
| TC-AUTH-005 | Login fails with both fields empty | 1. Navigate to `/auth/login`<br>2. Leave username empty<br>3. Leave password empty<br>4. Click **Login**<br>5. Verify validation messages appear on both fields | Not Tested | Not Automated |
| TC-AUTH-006 | Login fails with empty username only | 1. Navigate to `/auth/login`<br>2. Leave username empty<br>3. Enter password: `admin123`<br>4. Click **Login**<br>5. Verify "Required" or similar validation on username field | Not Tested | Not Automated |
| TC-AUTH-007 | Login fails with empty password only | 1. Navigate to `/auth/login`<br>2. Enter username: `Admin`<br>3. Leave password empty<br>4. Click **Login**<br>5. Verify "Required" or similar validation on password field | Not Tested | Not Automated |
| TC-AUTH-008 | Password field masks characters | 1. Navigate to `/auth/login`<br>2. Click password input<br>3. Type any characters<br>4. Verify characters are displayed as dots/asterisks | Not Tested | Not Automated |
| TC-AUTH-009 | Error message is generic (no username enumeration) | 1. Login with wrong password<br>2. Note error message text<br>3. Login with non-existent username<br>4. Verify both errors show the same generic message (not "user not found" vs "wrong password") | Not Tested | Not Automated |
| TC-AUTH-010 | Login with username containing leading/trailing spaces | 1. Navigate to `/auth/login`<br>2. Enter username: `  Admin  ` (with spaces)<br>3. Enter password: `admin123`<br>4. Click **Login**<br>5. Verify login succeeds (spaces trimmed) or appropriate error shown | Not Tested | Not Automated |
| TC-AUTH-011 | Login with uppercase username variant | 1. Navigate to `/auth/login`<br>2. Enter username: `ADMIN`<br>3. Enter password: `admin123`<br>4. Click **Login**<br>5. Verify behavior — success if case-insensitive, error if case-sensitive | Not Tested | Not Automated |
| TC-AUTH-012 | Login with SQL injection string in username | 1. Navigate to `/auth/login`<br>2. Enter username: `' OR '1'='1`<br>3. Enter password: `anything`<br>4. Click **Login**<br>5. Verify login is rejected and no error/stack trace is exposed | Not Tested | Not Automated |
| TC-AUTH-013 | Login with XSS payload in username | 1. Navigate to `/auth/login`<br>2. Enter username: `<script>alert('xss')</script>`<br>3. Enter password: `anything`<br>4. Click **Login**<br>5. Verify no script executes and input is sanitized | Not Tested | Not Automated |
| TC-AUTH-014 | Login with extremely long username (>255 chars) | 1. Navigate to `/auth/login`<br>2. Enter a 300-character string as username<br>3. Enter password: `admin123`<br>4. Click **Login**<br>5. Verify graceful error without application crash | Not Tested | Not Automated |
| TC-AUTH-015 | Forgot Password link is visible | 1. Navigate to `/auth/login`<br>2. Verify **Forgot your password?** link is present on the page | Not Tested | Not Automated |
| TC-AUTH-016 | Forgot Password — submit with valid username | 1. Navigate to `/auth/login`<br>2. Click **Forgot your password?**<br>3. Enter username: `Admin`<br>4. Click **Reset Password**<br>5. Verify confirmation message is shown | Not Tested | Not Automated |
| TC-AUTH-017 | Forgot Password — submit with empty username | 1. Navigate to `/auth/login`<br>2. Click **Forgot your password?**<br>3. Leave username empty<br>4. Click **Reset Password**<br>5. Verify validation error on username field | Not Tested | Not Automated |
| TC-AUTH-018 | Forgot Password — Cancel returns to login | 1. Navigate to `/auth/login`<br>2. Click **Forgot your password?**<br>3. Click **Cancel**<br>4. Verify user is returned to login page | Not Tested | Not Automated |
| TC-AUTH-019 | Successful logout | 1. Login as Admin<br>2. Click the user avatar / name in the top-right corner<br>3. Click **Logout**<br>4. Verify redirect to login page | Not Tested | Planned |
| TC-AUTH-020 | Back button after logout does not restore session | 1. Login as Admin<br>2. Logout<br>3. Press browser **Back** button<br>4. Verify the application redirects to login (session not restored) | Not Tested | Not Automated |
