# TC-PERFORMANCE — Performance Management Test Cases

**Module:** Performance  
**URL:** https://opensource-demo.orangehrmlive.com/web/index.php/performance/searchEvaluatePerformanceReview  
**Preconditions:** User is logged in as Admin.

---

## KPIs & Configuration

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-PERF-001 | Performance module loads | 1. Click **Performance** in the sidebar<br>2. Navigate to Performance > Configure > KPIs<br>3. Verify KPI list loads with columns: Key Performance Indicator, Job Title, Min Rate, Max Rate, Is Default, Actions | Not Tested | Not Automated |
| TC-PERF-002 | Add a new KPI | 1. Navigate to Performance > Configure > KPIs<br>2. Click **Add**<br>3. Enter Key Performance Indicator name: `Code Quality`<br>4. Select Job Title from dropdown<br>5. Set Minimum Rating: `0` and Maximum Rating: `10`<br>6. Optionally check **Make Default Scale**<br>7. Click **Save**<br>8. Verify KPI appears in list | Not Tested | Not Automated |
| TC-PERF-003 | Add KPI — Min Rating greater than Max Rating | 1. Navigate to Performance > Configure > KPIs<br>2. Click **Add**<br>3. Enter KPI Name<br>4. Set Min Rating: `10` and Max Rating: `5`<br>5. Click **Save**<br>6. Verify validation error | Not Tested | Not Automated |
| TC-PERF-004 | Add KPI — blank required fields | 1. Navigate to Performance > Configure > KPIs<br>2. Click **Add**<br>3. Leave all fields empty<br>4. Click **Save**<br>5. Verify "Required" validation | Not Tested | Not Automated |

---

## Performance Reviews

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-PERF-005 | Create a Performance Review | 1. Navigate to Performance > Manage Reviews (URL: `/performance/searchEvaluatePerformanceReview`)<br>2. Click **Add**<br>3. Select Employee<br>4. Select Supervisor<br>5. Set Review Period (From/To dates)<br>6. Set Due Date<br>7. Click **Save**<br>8. Verify review appears in Employee Reviews list | Not Tested | Not Automated |
| TC-PERF-006 | Performance Review — missing employee | 1. Navigate to Performance > Manage Reviews > Activate Reviews<br>2. Click **Add**<br>3. Leave Employee field empty<br>4. Click **Activate**<br>5. Verify "Required" validation | Not Tested | Not Automated |
| TC-PERF-007 | Search Performance Reviews by employee | 1. Navigate to Performance > Manage Reviews<br>2. Enter employee name in search<br>3. Click **Search**<br>4. Verify results match the employee | Not Tested | Not Automated |

---

## Trackers

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-PERF-008 | Add a Performance Tracker | 1. Navigate to Performance > Configure > Trackers<br>2. Click **Add**<br>3. Enter Tracker Name: `Q1 2026 Tracker`<br>4. Select Employee<br>5. Add Reviewers<br>6. Click **Save**<br>7. Verify tracker appears in list | Not Tested | Not Automated |
| TC-PERF-009 | View My Performance Trackers | 1. Navigate to Performance > My Trackers<br>2. Verify any trackers assigned to the logged-in user are listed | Not Tested | Not Automated |
| TC-PERF-010 | Add log entry to Performance Tracker | 1. Navigate to Performance > My Trackers<br>2. Click on a tracker<br>3. Click **Add Log**<br>4. Enter Achievement and Comments<br>5. Click **Save**<br>6. Verify log entry appears in the tracker | Not Tested | Not Automated |
