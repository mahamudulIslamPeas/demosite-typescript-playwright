import { Page, expect } from '@playwright/test';
import { chooseSuggestion, inputGroup } from '../utils/oxd';

export class AttendancePage {
  /** @description Title of the punch form while punched out */
  private readonly punchInHeading = this.page.getByRole('heading', { name: 'Punch In' });

  /** @description Title of the punch form while punched in */
  private readonly punchOutHeading = this.page.getByRole('heading', { name: 'Punch Out' });

  /** @description Pre-filled Date field of the punch form */
  private readonly dateInput = inputGroup(this.page, 'Date').getByRole('textbox');

  /** @description Pre-filled Time field of the punch form */
  private readonly timeInput = inputGroup(this.page, 'Time').getByRole('textbox');

  /** @description Optional note of the punch form */
  private readonly noteInput = this.page.getByPlaceholder('Type here');

  /** @description Button that records a punch in */
  private readonly inButton = this.page.getByRole('button', { name: 'In', exact: true });

  /** @description Button that records a punch out */
  private readonly outButton = this.page.getByRole('button', { name: 'Out', exact: true });

  /** @description Employee Name type-ahead of Employee Records */
  private readonly employeeGroup = inputGroup(this.page, 'Employee Name');

  /** @description Button that lists records for the chosen date */
  private readonly viewButton = this.page.locator('form').getByRole('button', { name: 'View' });

  /** @description Attendance record rows */
  private readonly rows = this.page.locator('.oxd-table-body .oxd-table-card');

  /** @description Sum of the listed durations */
  private readonly totalDuration = this.page.getByText(/^Total Duration \(Hours\):/);

  /** @description Toast confirming a punch */
  private readonly successToast = this.page.locator('.oxd-toast').filter({ hasText: 'Success' });

  constructor(private readonly page: Page) {}

  /**
   * @description Opens Punch In/Out and asserts date and time are pre-filled.
   * @param {'in' | 'out'} state - Which form is expected
   * @param {string} today - Today in the instance's display format
   * @returns {Promise<void>}
   */
  async gotoPunch(state: 'in' | 'out', today: string): Promise<void> {
    await this.page.goto('/web/index.php/attendance/punchIn');
    console.log('[AttendancePage]-Navigated to Punch In/Out');

    await expect(state === 'in' ? this.punchInHeading : this.punchOutHeading).toBeVisible();
    console.log(`[AttendancePage]-Asserted: punch ${state} form is shown`);

    await expect(this.dateInput).toHaveValue(today);
    console.log('[AttendancePage]-Asserted: date is pre-filled with today');

    await expect(this.timeInput).toHaveValue(/^\d{2}:\d{2}( [AP]M)?$/);
    console.log('[AttendancePage]-Asserted: time is pre-filled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Records a punch in with a note.
   * @param {string} note - Punch in note
   * @returns {Promise<void>}
   */
  async punchIn(note: string): Promise<void> {
    await this.noteInput.fill(note);
    console.log('[AttendancePage]-Filled the note');

    await this.inButton.click();
    console.log('[AttendancePage]-Clicked In');

    await expect(this.successToast).toBeVisible();
    await expect(this.punchOutHeading).toBeVisible();
    console.log('[AttendancePage]-Asserted: punch in saved, form now offers Punch Out');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Sets the punch out time, then records the punch out.
   * @param {string} time - e.g. "02:00 AM"
   * @returns {Promise<void>}
   */
  async punchOutAt(time: string): Promise<void> {
    await this.timeInput.fill(time);
    await this.timeInput.press('Tab');
    console.log(`[AttendancePage]-Set punch out time to ${time}`);

    await expect(this.timeInput).toHaveValue(time);
    console.log('[AttendancePage]-Asserted: time holds the entered value');

    await this.outButton.click();
    console.log('[AttendancePage]-Clicked Out');

    await expect(this.successToast).toBeVisible();
    await expect(this.punchInHeading).toBeVisible();
    console.log('[AttendancePage]-Asserted: punch out saved, form offers Punch In again');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Opens My Records, which lists today's records by default.
   * @returns {Promise<void>}
   */
  async gotoMyRecords(): Promise<void> {
    await this.page.goto('/web/index.php/attendance/viewMyAttendanceRecord');
    console.log('[AttendancePage]-Navigated to My Records');

    await expect(this.viewButton).toBeEnabled();
    console.log('[AttendancePage]-Asserted: View button is enabled');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Lists one employee's records for one date in Employee Records.
   * @param {string} firstName - Unique first name of the employee
   * @param {string} date - Date in the instance's display format
   * @returns {Promise<void>}
   */
  async viewEmployeeRecords(firstName: string, date: string): Promise<void> {
    await this.page.goto('/web/index.php/attendance/viewAttendanceRecord');
    console.log('[AttendancePage]-Navigated to Employee Records');

    await chooseSuggestion(this.employeeGroup, firstName);
    console.log('[AttendancePage]-Selected the employee');

    await this.dateInput.fill(date);
    await this.dateInput.press('Tab');
    console.log(`[AttendancePage]-Set the date to ${date}`);

    await expect(this.dateInput).toHaveValue(date);
    console.log('[AttendancePage]-Asserted: date holds the entered value');

    await this.viewButton.click();
    console.log('[AttendancePage]-Clicked View');

    await expect(this.page).toHaveURL(/employeeId=\d+/);
    console.log('[AttendancePage]-Asserted: records of the employee are requested');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts a single record showing all the texts, and the total duration.
   * @param {string[]} texts - Notes, dates or durations expected in the row
   * @param {string} total - Total hours, e.g. "2.00"
   * @returns {Promise<void>}
   */
  async assertSingleRecord(texts: string[], total: string): Promise<void> {
    await expect(this.rows).toHaveCount(1);
    for (const text of texts) {
      await expect(this.rows).toContainText(text);
      console.log(`[AttendancePage]-Asserted: record shows ${text}`);
    }
    await expect(this.totalDuration).toHaveText(`Total Duration (Hours): ${total}`);
    console.log(`[AttendancePage]-Asserted: total duration is ${total}`);

    await this.page.waitForTimeout(3_000);
  }
}
