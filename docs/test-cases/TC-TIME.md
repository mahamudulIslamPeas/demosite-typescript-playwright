# TC-TIME — Time & Attendance Test Cases

**Module:** Time  
**URL:** https://opensource-demo.orangehrmlive.com/web/index.php/time/viewEmployeeTimesheet  
**Preconditions:** User is logged in as Admin. At least one project is configured.

---

## Timesheets

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-TIME-001 | Time module loads and displays timesheet view | 1. Click **Time** in the sidebar<br>2. Navigate to Time > Timesheets > My Timesheets<br>3. Verify timesheet grid loads for current week | Not Tested | Planned |
| TC-TIME-002 | Add time entry to timesheet | 1. Navigate to Time > Timesheets > My Timesheets<br>2. Click **Add Row**<br>3. Select Project and Activity<br>4. Enter hours for a day column (e.g., 8.00)<br>5. Click **Save**<br>6. Verify entry saved in grid | Not Tested | Not Automated |
| TC-TIME-003 | Submit timesheet for approval | 1. Navigate to My Timesheets<br>2. Add at least one time entry<br>3. Click **Submit**<br>4. Confirm submission<br>5. Verify timesheet status changes to Submitted | Not Tested | Not Automated |
| TC-TIME-004 | Add timesheet row — no project selected | 1. Navigate to My Timesheets<br>2. Click **Add Row**<br>3. Leave Project empty<br>4. Click **Save**<br>5. Verify "Required" validation on Project field | Not Tested | Not Automated |
| TC-TIME-005 | Enter invalid hours (negative value) | 1. Navigate to My Timesheets<br>2. Click **Add Row**<br>3. Select valid Project and Activity<br>4. Enter hours: `-2`<br>5. Click **Save**<br>6. Verify validation error on hours field | Not Tested | Not Automated |
| TC-TIME-006 | Enter hours exceeding 24 in a day | 1. Navigate to My Timesheets<br>2. Click **Add Row**<br>3. Select Project and Activity<br>4. Enter hours: `25` for a single day<br>5. Click **Save**<br>6. Verify validation error or warning | Not Tested | Not Automated |
| TC-TIME-007 | View Employee Timesheets (Admin) | 1. Navigate to Time > Timesheets > Employee Timesheets<br>2. Search for an employee<br>3. Select their timesheet<br>4. Verify timesheet entries are visible | Not Tested | Not Automated |
| TC-TIME-008 | Approve Employee Timesheet | 1. Navigate to Time > Timesheets > Employee Timesheets<br>2. Find a submitted timesheet<br>3. Click **Approve**<br>4. Verify status changes to Approved | Not Tested | Not Automated |

---

## Attendance

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-TIME-009 | Punch In — record attendance | 1. Navigate to Time > Attendance > My Records<br>2. Click **Punch In**<br>3. Verify current date and time are pre-filled<br>4. Enter optional Note<br>5. Click **In**<br>6. Verify punch-in recorded | Not Tested | Not Automated |
| TC-TIME-010 | Punch Out — after Punch In | 1. After punching in (TC-TIME-009)<br>2. Navigate to Time > Attendance > My Records<br>3. Click **Punch Out**<br>4. Verify duration is calculated<br>5. Click **Out**<br>6. Verify punch-out recorded with duration | Not Tested | Not Automated |
| TC-TIME-011 | View Employee Attendance Records (Admin) | 1. Navigate to Time > Attendance > Employee Records<br>2. Search for an employee<br>3. Set date range<br>4. Click **View**<br>5. Verify attendance records displayed | Not Tested | Not Automated |

---

## Project Info

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-TIME-012 | Add a new Project | 1. Navigate to Time > Project Info > Projects<br>2. Click **Add**<br>3. Enter Project Name: `Test Automation Project`<br>4. Select Customer (if required)<br>5. Click **Save**<br>6. Verify project appears in list | Not Tested | Not Automated |
| TC-TIME-013 | Add a Project Activity | 1. Navigate to Time > Project Info > Projects<br>2. Click on an existing project<br>3. Click **Add Activity**<br>4. Enter Activity Name: `Development`<br>5. Click **Save**<br>6. Verify activity listed under project | Not Tested | Not Automated |
| TC-TIME-014 | Delete a Project Activity | 1. Navigate to Time > Project Info > Projects<br>2. Open a project<br>3. Select an activity checkbox<br>4. Click **Delete**<br>5. Confirm in dialog<br>6. Verify activity removed | Not Tested | Not Automated |
| TC-TIME-015 | Generate Time Report | 1. Navigate to Time > Reports > Project Reports<br>2. Select Project Name<br>3. Set date range<br>4. Click **View**<br>5. Verify time report with hours per activity | Not Tested | Not Automated |
