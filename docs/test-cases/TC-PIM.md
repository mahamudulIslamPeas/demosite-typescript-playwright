# TC-PIM — Personal Information Management Test Cases

**Module:** PIM (Employee Management)  
**URL:** https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList  
**Preconditions:** User is logged in as Admin.

---

## Employee List & Search

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-PIM-001 | Employee List page loads | 1. Click **PIM** in the sidebar<br>2. Verify **Employee List** page loads<br>3. Verify table headers: Id, First (& Middle) Name, Last Name, Job Title, Employment Status, Sub Unit, Supervisor, Actions | Not Tested | Planned |
| TC-PIM-002 | Search employee by name | 1. Navigate to PIM > Employee List<br>2. Enter a known employee first name in the **Employee Name** field<br>3. Click **Search**<br>4. Verify only matching employees appear | Not Tested | Planned |
| TC-PIM-003 | Search employee by Employee ID | 1. Navigate to PIM > Employee List<br>2. Enter a known Employee ID<br>3. Click **Search**<br>4. Verify exact match returned | Not Tested | Not Automated |
| TC-PIM-004 | Search returns "No Records Found" for non-existent name | 1. Navigate to PIM > Employee List<br>2. Enter `ZZZ_NonExistent_Name` in Employee Name<br>3. Click **Search**<br>4. Verify empty state message | Not Tested | Not Automated |
| TC-PIM-005 | Reset search filters | 1. Navigate to PIM > Employee List<br>2. Apply any filter and search<br>3. Click **Reset**<br>4. Verify all filters are cleared and full list is shown | Not Tested | Not Automated |

---

## Add Employee

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-PIM-006 | Add a new Employee with minimal required data | 1. Navigate to PIM > Add Employee<br>2. Enter First Name: `John`<br>3. Enter Last Name: `Doe`<br>4. Note auto-generated Employee ID<br>5. Click **Save**<br>6. Verify redirect to employee profile and success toast | Not Tested | Planned |
| TC-PIM-007 | Add Employee fails with blank First Name | 1. Navigate to PIM > Add Employee<br>2. Leave First Name empty<br>3. Enter Last Name: `Smith`<br>4. Click **Save**<br>5. Verify "Required" validation on First Name | Not Tested | Not Automated |
| TC-PIM-008 | Add Employee fails with blank Last Name | 1. Navigate to PIM > Add Employee<br>2. Enter First Name: `Jane`<br>3. Leave Last Name empty<br>4. Click **Save**<br>5. Verify "Required" validation on Last Name | Not Tested | Not Automated |
| TC-PIM-009 | Add Employee with duplicate Employee ID | 1. Navigate to PIM > Add Employee<br>2. Manually change Employee ID to an existing ID<br>3. Enter valid First and Last Name<br>4. Click **Save**<br>5. Verify "Already exists" error on Employee ID | Not Tested | Not Automated |
| TC-PIM-010 | Add Employee with profile photo upload | 1. Navigate to PIM > Add Employee<br>2. Enter First Name: `Photo` and Last Name: `Test`<br>3. Click the profile photo upload area<br>4. Upload a valid JPEG image (< 1 MB)<br>5. Click **Save**<br>6. Verify photo is displayed on profile | Not Tested | Not Automated |
| TC-PIM-011 | Add Employee photo upload — invalid file type | 1. Navigate to PIM > Add Employee<br>2. Click the profile photo upload area<br>3. Upload a `.pdf` file<br>4. Verify error: file type not accepted | Not Tested | Not Automated |

---

## Employee Personal Details

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-PIM-012 | Edit employee Personal Details | 1. Navigate to PIM > Employee List<br>2. Click an employee record<br>3. Navigate to **Personal Details** tab<br>4. Click **Edit**<br>5. Update Nationality<br>6. Click **Save**<br>7. Verify success toast and saved value | Not Tested | Not Automated |
| TC-PIM-013 | Edit employee Contact Details | 1. Open employee profile<br>2. Click **Contact Details** tab<br>3. Click **Edit**<br>4. Enter Work Phone: `+1-555-0100`<br>5. Enter Work Email: `john.doe@example.com`<br>6. Click **Save**<br>7. Verify saved values persist | Not Tested | Not Automated |
| TC-PIM-014 | Contact Details — invalid email format | 1. Open employee profile > Contact Details<br>2. Click **Edit**<br>3. Enter Work Email: `notanemail`<br>4. Click **Save**<br>5. Verify "Expected format: admin@example.com" validation | Not Tested | Not Automated |
| TC-PIM-015 | Add Emergency Contact | 1. Open employee profile<br>2. Click **Emergency Contacts** tab<br>3. Click **Add**<br>4. Enter Name: `Jane Doe`<br>5. Enter Relationship: `Spouse`<br>6. Enter Home Phone: `555-1234`<br>7. Click **Save**<br>8. Verify contact appears in table | Not Tested | Not Automated |
| TC-PIM-016 | Delete Emergency Contact | 1. Open employee profile > Emergency Contacts<br>2. Select checkbox on existing contact<br>3. Click **Delete**<br>4. Confirm in dialog<br>5. Verify contact removed | Not Tested | Not Automated |

---

## Employee Job & Salary

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-PIM-017 | Edit employee Job details | 1. Open employee profile<br>2. Click **Job** tab<br>3. Click **Edit**<br>4. Set Job Title from dropdown<br>5. Set Employment Status<br>6. Set Join Date<br>7. Click **Save**<br>8. Verify saved values | Not Tested | Not Automated |
| TC-PIM-018 | View employee Salary component | 1. Open employee profile<br>2. Click **Salary** tab<br>3. Click **Add**<br>4. Select Pay Grade and Currency<br>5. Enter basic salary amount<br>6. Click **Save**<br>7. Verify salary entry in table | Not Tested | Not Automated |
| TC-PIM-019 | Add Immigration record (Passport/Visa) | 1. Open employee profile<br>2. Click **Immigration** tab<br>3. Click **Add**<br>4. Select Document: `Passport`<br>5. Enter Number, Issue Date, Expiry Date<br>6. Click **Save**<br>7. Verify record appears | Not Tested | Not Automated |

---

## Reports

| Test Case ID | Scenario | Steps | Status | Automation Status |
|---|---|---|---|---|
| TC-PIM-020 | Generate PIM Report | 1. Navigate to PIM > Reports<br>2. Click **Employee Reports**<br>3. Enter Report Name<br>4. Select at least one field<br>5. Click **Save**<br>6. Click **Run** (view report)<br>7. Verify report data is displayed | Not Tested | Not Automated |
| TC-PIM-021 | PIM Report — no fields selected | 1. Navigate to PIM > Reports<br>2. Click **Add**<br>3. Enter Report Name<br>4. Do not select any fields<br>5. Click **Save**<br>6. Verify validation error | Not Tested | Not Automated |
| TC-PIM-022 | Delete an employee record | 1. Navigate to PIM > Employee List<br>2. Select checkbox on a test employee<br>3. Click **Delete Selected**<br>4. Confirm in dialog<br>5. Verify employee removed from list | Not Tested | Not Automated |
| TC-PIM-023 | Add Qualification — Education | 1. Open employee profile > Qualifications tab<br>2. Click **Add** in Education section<br>3. Enter Level: `Bachelor's`<br>4. Enter Year, GPA<br>5. Click **Save**<br>6. Verify record appears | Not Tested | Not Automated |
| TC-PIM-024 | Add Skill to employee | 1. Open employee profile > Qualifications tab<br>2. Click **Add** in Skills section<br>3. Select Skill from dropdown<br>4. Set Proficiency level<br>5. Click **Save**<br>6. Verify skill appears | Not Tested | Not Automated |
| TC-PIM-025 | View employee Dependents | 1. Open employee profile<br>2. Click **Dependents** tab<br>3. Click **Add**<br>4. Enter Name: `Child One`<br>5. Select Relationship: `Child`<br>6. Click **Save**<br>7. Verify dependent appears in table | Not Tested | Not Automated |
