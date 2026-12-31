# TC-LEAVE — Leave Management Test Cases

**Module:** Leave  
**URL:** https://opensource-demo.orangehrmlive.com/web/index.php/leave/viewLeaveList  
**Preconditions:** User is logged in as Admin. At least one Leave Type is configured.

---

## Leave List & Overview

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-LEAVE-001 | Leave module loads and displays Leave List | 1. Click **Leave** in the sidebar<br>2. Navigate to Leave > Leave List<br>3. Verify table headers: Date, Employee Name, Leave Type, Leave Balance (Days), Number of Days, Status, Comments, Actions | Not Tested | Planned |
| TC-LEAVE-002 | Filter leave list by status | 1. Navigate to Leave > Leave List<br>2. Select Status: `Pending Approval` from dropdown<br>3. Click **Search**<br>4. Verify only Pending records are shown | Not Tested | Not Automated |
| TC-LEAVE-003 | Filter leave list by Leave Type | 1. Navigate to Leave > Leave List<br>2. Select a Leave Type from dropdown<br>3. Click **Search**<br>4. Verify results match the selected type | Not Tested | Not Automated |
| TC-LEAVE-004 | Leave list search with date range | 1. Navigate to Leave > Leave List<br>2. Set From Date and To Date<br>3. Click **Search**<br>4. Verify results fall within date range | Not Tested | Not Automated |
| TC-LEAVE-005 | Reset leave list filters | 1. Navigate to Leave > Leave List<br>2. Apply filters and search<br>3. Click **Reset**<br>4. Verify filters cleared and all records shown | Not Tested | Not Automated |

---

## Apply Leave

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-LEAVE-006 | Apply Leave with valid data | 1. Navigate to Leave > Apply<br>2. Select Leave Type (requires at least one type with available balance; demo may show "No Leave Types with Leave Balance" if entitlements are zero — add entitlement first)<br>3. Set From Date and To Date (future dates)<br>4. Enter Comments (optional)<br>5. Click **Apply**<br>6. Verify success message and leave appears as Pending | Not Tested | Planned |
| TC-LEAVE-007 | Apply Leave — From Date after To Date | 1. Navigate to Leave > Apply<br>2. Select Leave Type<br>3. Set From Date to a date after To Date<br>4. Click **Apply**<br>5. Verify validation error: "To date must be after from date" | Not Tested | Not Automated |
| TC-LEAVE-008 | Apply Leave — no Leave Type selected | 1. Navigate to Leave > Apply<br>2. Leave Leave Type empty<br>3. Set valid dates<br>4. Click **Apply**<br>5. Verify "Required" validation on Leave Type | Not Tested | Not Automated |
| TC-LEAVE-009 | Apply Leave — dates in the past | 1. Navigate to Leave > Apply<br>2. Select Leave Type<br>3. Set both dates to 30 days in the past<br>4. Click **Apply**<br>5. Observe whether past-date leave is accepted or rejected | Not Tested | Not Automated |
| TC-LEAVE-010 | Apply Leave — partial day leave | 1. Navigate to Leave > Apply<br>2. Select Leave Type<br>3. Set same date for From and To<br>4. Select duration: **Half Day - Morning**<br>5. Click **Apply**<br>6. Verify 0.5 day deducted from balance | Not Tested | Not Automated |

---

## Assign Leave (Admin)

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-LEAVE-011 | Assign Leave to an employee | 1. Navigate to Leave > Assign Leave<br>2. Search and select an Employee<br>3. Select Leave Type<br>4. Set From Date and To Date<br>5. Enter Comments<br>6. Click **Assign**<br>7. Verify leave appears in Leave List as Scheduled | Not Tested | Not Automated |
| TC-LEAVE-012 | Assign Leave — employee field empty | 1. Navigate to Leave > Assign Leave<br>2. Leave Employee field empty<br>3. Click **Assign**<br>4. Verify "Required" validation | Not Tested | Not Automated |

---

## Approve / Reject Leave

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-LEAVE-013 | Approve a Pending Leave request | 1. Navigate to Leave > Leave List<br>2. Filter by Status: Pending Approval<br>3. Click on a pending leave record<br>4. Click **Approve**<br>5. Verify status changes to Approved | Not Tested | Not Automated |
| TC-LEAVE-014 | Reject a Pending Leave request | 1. Navigate to Leave > Leave List<br>2. Filter by Status: Pending Approval<br>3. Click on a pending leave record<br>4. Click **Reject**<br>5. Add rejection comment<br>6. Verify status changes to Rejected | Not Tested | Not Automated |
| TC-LEAVE-015 | Cancel an Approved Leave | 1. Navigate to Leave > Leave List<br>2. Filter by Status: Approved<br>3. Click on an approved record<br>4. Click **Cancel**<br>5. Verify status changes to Cancelled | Not Tested | Not Automated |

---

## Leave Entitlements & Configuration

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-LEAVE-016 | Add Leave Entitlement for an employee | 1. Navigate to Leave > Entitlements > Add Entitlements<br>2. Select Employee<br>3. Select Leave Type<br>4. Set Leave Period<br>5. Enter Entitlement (number of days)<br>6. Click **Save**<br>7. Verify entitlement saved | Not Tested | Not Automated |
| TC-LEAVE-017 | Add Leave Entitlement — negative days | 1. Navigate to Leave > Entitlements > Add Entitlements<br>2. Enter Entitlement: `-5`<br>3. Click **Save**<br>4. Verify validation error | Not Tested | Not Automated |
| TC-LEAVE-018 | View Leave Calendar | 1. Navigate to Leave > Leave Calendar<br>2. Verify calendar view loads<br>3. Verify current month is displayed by default | Not Tested | Not Automated |
| TC-LEAVE-019 | View Leave Types configuration | 1. Navigate to Leave > Configure > Leave Types<br>2. Verify list of leave types (Annual, Casual, Medical, etc.) | Not Tested | Not Automated |
| TC-LEAVE-020 | Add a new Leave Type | 1. Navigate to Leave > Configure > Leave Types<br>2. Click **Add**<br>3. Enter Name: `Compassionate Leave`<br>4. Set Entitlement: `Allowed`<br>5. Click **Save**<br>6. Verify new leave type in list | Not Tested | Not Automated |
