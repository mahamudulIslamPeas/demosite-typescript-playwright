import { Page, expect } from '@playwright/test';
import { chooseSuggestion, inputGroup } from '../utils/oxd';
import { toUiDate } from '../utils/recPerfDate';

export class CandidateProfilePage {
  /** @description Title of the profile section of a stored candidate */
  private readonly profileHeading = this.page.getByRole('heading', { name: 'Candidate Profile' });

  /** @description Button that starts shortlisting */
  private readonly shortlistButton = this.page.getByRole('button', { name: 'Shortlist' });

  /** @description Button that starts interview scheduling */
  private readonly scheduleButton = this.page.getByRole('button', { name: 'Schedule Interview' });

  /** @description Button that starts rejection */
  private readonly rejectButton = this.page.getByRole('button', { name: 'Reject' });

  /** @description Notes input of the action forms */
  private readonly notesInput = this.page.getByPlaceholder('Type here');

  /** @description Submit button of the action forms */
  private readonly saveButton = this.page.getByRole('button', { name: 'Save' });

  /** @description Title of the interview form */
  private readonly interviewHeading = this.page.getByRole('heading', { name: 'Schedule Interview' });

  /** @description Interview title input */
  private readonly titleInput = inputGroup(this.page, 'Interview Title').getByRole('textbox');

  /** @description Interviewer type-ahead group */
  private readonly interviewerGroup = inputGroup(this.page, 'Interviewer');

  /** @description Interview date input */
  private readonly dateInput = inputGroup(this.page, 'Date').getByRole('textbox');

  /** @description Interview time input */
  private readonly timeInput = this.page.getByPlaceholder('hh:mm');

  constructor(private readonly page: Page) {}

  /**
   * @description Opens a stored candidate.
   * @param {number} candidateId - Candidate id
   * @returns {Promise<void>}
   */
  async goto(candidateId: number): Promise<void> {
    await this.page.goto(`/web/index.php/recruitment/addCandidate/${candidateId}`);
    console.log('[CandidateProfilePage]-Navigated to the candidate record');

    await expect(this.profileHeading).toBeVisible();
    console.log('[CandidateProfilePage]-Asserted: candidate profile is visible');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Asserts the application status shown on the record.
   * @param {string} status - Status label
   * @returns {Promise<void>}
   */
  async assertStatus(status: string): Promise<void> {
    await expect(this.page.getByText(`Status: ${status}`, { exact: true })).toBeVisible();
    console.log(`[CandidateProfilePage]-Asserted: status is ${status}`);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Shortlists the candidate with a note.
   * @param {string} note - Note text
   * @returns {Promise<void>}
   */
  async shortlist(note: string): Promise<void> {
    await this.shortlistButton.click();
    console.log('[CandidateProfilePage]-Clicked Shortlist');

    await this.submitWithNote('Shortlist Candidate', note);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Rejects the candidate with a note.
   * @param {string} note - Note text
   * @returns {Promise<void>}
   */
  async reject(note: string): Promise<void> {
    await this.rejectButton.click();
    console.log('[CandidateProfilePage]-Clicked Reject');

    await this.submitWithNote('Reject Candidate', note);

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Books an interview for a shortlisted candidate.
   * @param {object} interview - Title, interviewer, date (yyyy-mm-dd) and time of the interview
   * @returns {Promise<void>}
   */
  async scheduleInterview(interview: {
    title: string;
    interviewerQuery: string;
    interviewerName: string;
    date: string;
    time: string;
  }): Promise<void> {
    await this.scheduleButton.click();
    console.log('[CandidateProfilePage]-Clicked Schedule Interview');

    await expect(this.interviewHeading).toBeVisible();
    console.log('[CandidateProfilePage]-Asserted: interview form is shown');

    await this.titleInput.fill(interview.title);
    console.log('[CandidateProfilePage]-Filled the interview title');

    await expect(this.titleInput).toHaveValue(interview.title);
    console.log('[CandidateProfilePage]-Asserted: interview title holds the value');

    await chooseSuggestion(this.interviewerGroup, interview.interviewerQuery, interview.interviewerName);
    console.log('[CandidateProfilePage]-Picked the interviewer');

    await expect(this.interviewerGroup.getByRole('textbox')).toHaveValue(new RegExp(interview.interviewerQuery));
    console.log('[CandidateProfilePage]-Asserted: interviewer is filled');

    const dateText = toUiDate(interview.date, (await this.dateInput.getAttribute('placeholder')) ?? 'yyyy-dd-mm');
    await this.dateInput.fill(dateText);
    await this.dateInput.press('Tab');
    console.log('[CandidateProfilePage]-Filled the interview date');

    await expect(this.dateInput).toHaveValue(dateText);
    console.log('[CandidateProfilePage]-Asserted: interview date holds the value');

    await this.timeInput.fill(interview.time);
    await this.titleInput.click();
    console.log('[CandidateProfilePage]-Filled the interview time');

    await expect(this.timeInput).toHaveValue(interview.time);
    console.log('[CandidateProfilePage]-Asserted: interview time holds the value');

    await this.saveButton.click();
    console.log('[CandidateProfilePage]-Clicked Save');

    await expect(this.profileHeading).toBeVisible();
    console.log('[CandidateProfilePage]-Asserted: back on the candidate record');

    await this.page.waitForTimeout(3_000);
  }

  /**
   * @description Reloads the record and asserts the resume is stored with it.
   * @param {string} fileName - Uploaded file name
   * @returns {Promise<void>}
   */
  async assertResumeAttached(fileName: string): Promise<void> {
    await expect(this.page).toHaveURL(/addCandidate\/\d+/);
    console.log('[CandidateProfilePage]-Asserted: candidate was stored');

    await this.page.reload();
    console.log('[CandidateProfilePage]-Reloaded the candidate record');

    await expect(this.page.getByText(fileName, { exact: true })).toBeVisible();
    console.log(`[CandidateProfilePage]-Asserted: resume ${fileName} is attached`);

    await this.page.waitForTimeout(3_000);
  }

  private async submitWithNote(heading: string, note: string): Promise<void> {
    await expect(this.page.getByRole('heading', { name: heading })).toBeVisible();
    console.log(`[CandidateProfilePage]-Asserted: ${heading} form is shown`);

    await this.notesInput.fill(note);
    console.log('[CandidateProfilePage]-Filled the note');

    await expect(this.notesInput).toHaveValue(note);
    console.log('[CandidateProfilePage]-Asserted: note holds the value');

    await this.saveButton.click();
    console.log('[CandidateProfilePage]-Clicked Save');

    await expect(this.profileHeading).toBeVisible();
    console.log('[CandidateProfilePage]-Asserted: back on the candidate record');
  }
}
