# TC-RECRUITMENT — Recruitment Module Test Cases

**Module:** Recruitment  
**URL:** https://opensource-demo.orangehrmlive.com/web/index.php/recruitment/viewJobVacancy  
**Preconditions:** User is logged in as Admin. At least one Job Title is configured.

---

## Job Vacancies

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-REC-001 | Recruitment module loads — Vacancies list | 1. Click **Recruitment** in the sidebar<br>2. Navigate to Recruitment > Vacancies<br>3. Verify vacancies table loads with columns: Vacancy, Job Title, Hiring Manager, Status, Actions | Not Tested | Planned |
| TC-REC-002 | Add a new Job Vacancy | 1. Navigate to Recruitment > Vacancies<br>2. Click **Add**<br>3. Enter Vacancy Name: `Senior QA Engineer`<br>4. Select Job Title from dropdown<br>5. Enter Hiring Manager (type-ahead)<br>6. Enter Number of Positions: `2` (optional)<br>7. Verify **Active** checkbox is checked by default<br>8. Click **Save**<br>9. Verify vacancy appears in list | Not Tested | Planned |
| TC-REC-003 | Add Vacancy — blank required fields | 1. Navigate to Recruitment > Vacancies<br>2. Click **Add**<br>3. Leave Vacancy Name and Job Title empty<br>4. Click **Save**<br>5. Verify "Required" validation on mandatory fields | Not Tested | Not Automated |
| TC-REC-004 | Add Vacancy — No. of Positions = 0 | 1. Navigate to Recruitment > Vacancies<br>2. Click **Add**<br>3. Enter valid Vacancy Name and Job Title<br>4. Set No. of Positions: `0`<br>5. Click **Save**<br>6. Verify validation error | Not Tested | Not Automated |
| TC-REC-005 | Add Vacancy — negative No. of Positions | 1. Navigate to Recruitment > Vacancies<br>2. Click **Add**<br>3. Enter valid fields<br>4. Set No. of Positions: `-1`<br>5. Click **Save**<br>6. Verify validation error | Not Tested | Not Automated |
| TC-REC-006 | Edit a Vacancy — deactivate it | 1. Navigate to Recruitment > Vacancies<br>2. Click edit icon on an active vacancy<br>3. Uncheck the **Active** checkbox<br>4. Click **Save**<br>5. Verify vacancy no longer appears as active | Not Tested | Not Automated |
| TC-REC-007 | Search vacancies by Job Title | 1. Navigate to Recruitment > Vacancies<br>2. Select a Job Title from the search filter<br>3. Click **Search**<br>4. Verify results match the selected job title | Not Tested | Not Automated |

---

## Candidates

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-REC-008 | View Candidates list | 1. Navigate to Recruitment > Candidates<br>2. Verify candidates table loads with columns: Vacancy, Candidate, Hiring Manager, Date of Application, Status, Actions | Not Tested | Planned |
| TC-REC-009 | Add a new Candidate manually | 1. Navigate to Recruitment > Candidates<br>2. Click **Add**<br>3. Select Vacancy<br>4. Enter First Name: `Test`, Last Name: `Candidate`<br>5. Enter Email: `testcandidate@example.com`<br>6. Click **Save**<br>7. Verify candidate appears in list with status Application Initiated | Not Tested | Planned |
| TC-REC-010 | Add Candidate — blank required fields | 1. Navigate to Recruitment > Candidates > Add<br>2. Leave all fields empty<br>3. Click **Save**<br>4. Verify "Required" validations | Not Tested | Not Automated |
| TC-REC-011 | Add Candidate — invalid email format | 1. Navigate to Recruitment > Candidates > Add<br>2. Enter valid name fields<br>3. Enter Email: `invalid-email`<br>4. Click **Save**<br>5. Verify email format validation error | Not Tested | Not Automated |
| TC-REC-012 | Attach resume to Candidate (PDF upload) | 1. Navigate to Recruitment > Candidates > Add<br>2. Fill required fields<br>3. Click **Browse** / upload area for resume<br>4. Upload a valid PDF file<br>5. Click **Save**<br>6. Verify resume is attached to the candidate record | Not Tested | Not Automated |
| TC-REC-013 | Shortlist a Candidate | 1. Navigate to Recruitment > Candidates<br>2. Click on a candidate with status Application Initiated<br>3. Click **Shortlist**<br>4. Add a note<br>5. Click **Save**<br>6. Verify status changes to Shortlisted | Not Tested | Not Automated |
| TC-REC-014 | Schedule an Interview for a Candidate | 1. Navigate to Recruitment > Candidates<br>2. Open a Shortlisted candidate<br>3. Click **Schedule Interview**<br>4. Enter Interview Title, Interviewers, Date, Time<br>5. Click **Save**<br>6. Verify interview scheduled and status updated | Not Tested | Not Automated |
| TC-REC-015 | Reject a Candidate | 1. Navigate to Recruitment > Candidates<br>2. Open any candidate<br>3. Click **Reject**<br>4. Add rejection notes<br>5. Click **Save**<br>6. Verify status changes to Application Rejected | Not Tested | Not Automated |
