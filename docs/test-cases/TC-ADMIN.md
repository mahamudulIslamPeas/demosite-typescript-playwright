# TC-ADMIN — Admin Module Test Cases

**Module:** Admin  
**URL:** https://opensource-demo.orangehrmlive.com/web/index.php/admin/viewSystemUsers  
**Preconditions:** User is logged in as Admin.

---

## User Management

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-ADMIN-001 | Admin module loads and displays System Users list | 1. Click **Admin** in the sidebar<br>2. Verify **System Users** page loads<br>3. Verify table headers: Username, User Role, Employee Name, Status | Not Tested | Planned |
| TC-ADMIN-002 | Add a new System User with valid data | 1. Navigate to Admin > User Management > Users<br>2. Click **Add**<br>3. Select User Role: `Admin`<br>4. Search and select an Employee Name<br>5. Enter Status: `Enabled`<br>6. Enter Username: `testuser_01`<br>7. Enter Password and Confirm Password: `Test@1234`<br>8. Click **Save**<br>9. Verify success toast and user appears in list | Not Tested | Planned |
| TC-ADMIN-003 | Add System User fails with duplicate username | 1. Navigate to Admin > User Management > Users<br>2. Click **Add**<br>3. Enter Username that already exists<br>4. Fill remaining required fields<br>5. Click **Save**<br>6. Verify error: "Already exists" | Not Tested | Not Automated |
| TC-ADMIN-004 | Add System User fails with blank required fields | 1. Navigate to Admin > User Management > Users<br>2. Click **Add**<br>3. Leave all fields empty<br>4. Click **Save**<br>5. Verify "Required" validation on all mandatory fields | Not Tested | Not Automated |
| TC-ADMIN-005 | Add System User — password mismatch | 1. Navigate to Admin > User Management > Users<br>2. Click **Add**<br>3. Enter Password: `Test@1234`<br>4. Enter Confirm Password: `Test@9999`<br>5. Click **Save**<br>6. Verify "Passwords do not match" error | Not Tested | Not Automated |
| TC-ADMIN-006 | Add System User — weak password rejected | 1. Navigate to Admin > User Management > Users<br>2. Click **Add**<br>3. Enter Password: `123`<br>4. Click **Save**<br>5. Verify password strength validation error | Not Tested | Not Automated |
| TC-ADMIN-007 | Edit an existing System User | 1. Navigate to Admin > User Management > Users<br>2. Click edit icon on a user row<br>3. Change Status to `Disabled`<br>4. Click **Save**<br>5. Verify updated status in the list | Not Tested | Not Automated |
| TC-ADMIN-008 | Delete a System User | 1. Navigate to Admin > User Management > Users<br>2. Select checkbox next to a non-Admin user<br>3. Click **Delete Selected**<br>4. Confirm deletion in dialog<br>5. Verify user is removed from list | Not Tested | Not Automated |
| TC-ADMIN-009 | Search users by username | 1. Navigate to Admin > User Management > Users<br>2. Enter a known username in the **Username** search field<br>3. Click **Search**<br>4. Verify only matching records are shown | Not Tested | Not Automated |
| TC-ADMIN-010 | Search users returns no results for non-existent username | 1. Navigate to Admin > User Management > Users<br>2. Enter `zzz_nonexistent` in Username search<br>3. Click **Search**<br>4. Verify "No Records Found" message | Not Tested | Not Automated |

---

## Job Titles

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-ADMIN-011 | View Job Titles list | 1. Navigate to Admin > Job > Job Titles<br>2. Verify list of job titles is displayed | Not Tested | Not Automated |
| TC-ADMIN-012 | Add a new Job Title | 1. Navigate to Admin > Job > Job Titles<br>2. Click **Add**<br>3. Enter Job Title: `QA Engineer`<br>4. Enter Job Description (optional)<br>5. Click **Save**<br>6. Verify new title appears in the list | Not Tested | Planned |
| TC-ADMIN-013 | Add Job Title with blank name | 1. Navigate to Admin > Job > Job Titles<br>2. Click **Add**<br>3. Leave Job Title field empty<br>4. Click **Save**<br>5. Verify "Required" validation | Not Tested | Not Automated |
| TC-ADMIN-014 | Delete a Job Title | 1. Navigate to Admin > Job > Job Titles<br>2. Select a job title checkbox<br>3. Click **Delete Selected**<br>4. Confirm in dialog<br>5. Verify title is removed | Not Tested | Not Automated |

---

## Organization Structure

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-ADMIN-015 | View Organization General Information | 1. Navigate to Admin > Organization > General Information<br>2. Verify org details form loads with fields: Name, Tax ID, Phone, Fax, Email, Address | Not Tested | Not Automated |
| TC-ADMIN-016 | Edit Organization Name | 1. Navigate to Admin > Organization > General Information<br>2. Click **Edit**<br>3. Change Organization Name<br>4. Click **Save**<br>5. Verify updated name persists | Not Tested | Not Automated |
| TC-ADMIN-017 | View Locations list | 1. Navigate to Admin > Organization > Locations<br>2. Verify locations table loads | Not Tested | Not Automated |
| TC-ADMIN-018 | Add a new Location | 1. Navigate to Admin > Organization > Locations<br>2. Click **Add**<br>3. Fill Name, Country, City<br>4. Click **Save**<br>5. Verify location appears in list | Not Tested | Not Automated |

---

## Nationalities & Configuration

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-ADMIN-019 | View Nationalities list | 1. Navigate to Admin > Nationalities<br>2. Verify list of nationalities loads | Not Tested | Not Automated |
| TC-ADMIN-020 | Add a new Nationality | 1. Navigate to Admin > Nationalities<br>2. Click **Add**<br>3. Enter Nationality name<br>4. Click **Save**<br>5. Verify it appears in list | Not Tested | Not Automated |
| TC-ADMIN-021 | View Pay Grades | 1. Navigate to Admin > Job > Pay Grades<br>2. Verify pay grades list loads | Not Tested | Not Automated |
| TC-ADMIN-022 | View Employment Status types | 1. Navigate to Admin > Job > Employment Status<br>2. Verify status types list loads | Not Tested | Not Automated |
| TC-ADMIN-023 | View Work Shifts | 1. Navigate to Admin > Job > Work Shifts<br>2. Verify work shifts list loads | Not Tested | Not Automated |
| TC-ADMIN-024 | Email Configuration page loads | 1. Navigate to Admin > Configuration > Email Configuration<br>2. Verify form loads with SMTP settings | Not Tested | Not Automated |
| TC-ADMIN-025 | Corporate Branding page loads | 1. Navigate to Admin > Configuration > Corporate Branding<br>2. Verify branding configuration page loads with theme options | Not Tested | Not Automated |
