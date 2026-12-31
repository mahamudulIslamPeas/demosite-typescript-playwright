# TC-DASHBOARD — Dashboard Test Cases

**Module:** Dashboard  
**URL:** https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index  
**Preconditions:** User is logged in as Admin.

---

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-DASH-001 | Dashboard loads after login | 1. Login as Admin<br>2. Verify URL contains `/dashboard/index`<br>3. Verify page heading or title is "Dashboard" | Not Tested | Planned |
| TC-DASH-002 | Side navigation menu is visible | 1. Login as Admin<br>2. Verify left sidebar contains menu items: Admin, PIM, Leave, Time, Recruitment, My Info, Performance, Dashboard, Directory, Maintenance, Claim, Buzz | Not Tested | Planned |
| TC-DASH-003 | Quick Launch widget is present | 1. Login as Admin<br>2. Verify the **Quick Launch** widget is displayed on the dashboard<br>3. Verify shortcut buttons (Assign Leave, Leave List, Timesheets, Apply Leave, My Leave, My Timesheet) are visible | Not Tested | Not Automated |
| TC-DASH-004 | Time at Work widget displays current date | 1. Login as Admin<br>2. Verify the **Time at Work** widget shows today's date | Not Tested | Not Automated |
| TC-DASH-005 | My Actions widget is displayed | 1. Login as Admin<br>2. Verify the **My Actions** widget area is present (may show pending items or empty state) | Not Tested | Not Automated |
| TC-DASH-006 | Navigation to Admin module from sidebar | 1. Login as Admin<br>2. Click **Admin** in the left sidebar<br>3. Verify URL changes to `/admin/viewSystemUsers`<br>4. Verify Admin page loads with correct title | Not Tested | Planned |
| TC-DASH-007 | Navigation to PIM module from sidebar | 1. Login as Admin<br>2. Click **PIM** in the left sidebar<br>3. Verify URL changes to `/pim/viewEmployeeList`<br>4. Verify Employee List page loads | Not Tested | Planned |
| TC-DASH-008 | OrangeHRM logo is displayed in the header | 1. Login as Admin<br>2. Verify the OrangeHRM logo is visible in the top-left of the header | Not Tested | Not Automated |
| TC-DASH-009 | Buzz social feed widget is displayed | 1. Login as Admin<br>2. Scroll down on the dashboard<br>3. Verify the **Buzz** feed widget is visible | Not Tested | Not Automated |
| TC-DASH-010 | User profile name is shown in the header | 1. Login as Admin<br>2. Verify the top-right corner displays the logged-in user's name or avatar | Not Tested | Not Automated |
