import { Page, Response } from '@playwright/test';
import { apiDelete, apiGet, apiPost } from './api';
import { uniqueSuffix } from './data';
import { SeededEmployee, createEmployee, deleteEmployee } from './employeeApi';
import { currentYearDate } from './recPerfDate';

export type NamedRecord = { id: number; name: string };

type IdRecord = { id: number };

/**
 * Seeds the prerequisites of the Recruitment and Performance tests and removes everything
 * that was created under them, including records the test itself added through the UI.
 */
export class RecPerfSandbox {
  private readonly employeeIds: number[] = [];
  private readonly jobTitleIds: number[] = [];
  private readonly candidateIds: number[] = [];
  private readonly trackerIds: number[] = [];

  constructor(private readonly page: Page) {
    page.on('response', (response) => void this.rememberCandidate(response));
  }

  async employee(): Promise<SeededEmployee> {
    const employee = await createEmployee(this.page);
    this.employeeIds.push(employee.empNumber);
    return employee;
  }

  async currentEmployee(): Promise<{ empNumber: number; firstName: string }> {
    return apiGet<{ empNumber: number; firstName: string }>(this.page, '/pim/myself');
  }

  async jobTitle(): Promise<NamedRecord> {
    const name = `AutoJob ${uniqueSuffix()}`;
    const { id } = await apiPost<IdRecord>(this.page, '/admin/job-titles', {
      title: name,
      description: '',
      specification: null,
      note: '',
    });
    this.jobTitleIds.push(id);
    return { id, name };
  }

  async vacancy(jobTitleId: number, hiringManager: number): Promise<NamedRecord> {
    const name = `AutoVacancy ${uniqueSuffix()}`;
    const { id } = await apiPost<IdRecord>(this.page, '/recruitment/vacancies', {
      name,
      jobTitleId,
      employeeId: hiringManager,
      numOfPositions: 1,
      description: '',
      status: true,
      isPublished: false,
    });
    return { id, name };
  }

  async candidate(vacancyId: number): Promise<NamedRecord> {
    const suffix = uniqueSuffix();
    const { id } = await apiPost<IdRecord>(this.page, '/recruitment/candidates', {
      firstName: 'Seeded',
      middleName: '',
      lastName: `Candidate${suffix}`,
      email: `seeded.${suffix}@example.com`,
      contactNumber: '',
      keywords: '',
      comment: '',
      dateOfApplication: currentYearDate(1, 5),
      consentToKeepData: false,
      vacancyId,
    });
    this.candidateIds.push(id);
    return { id, name: `Candidate${suffix}` };
  }

  async shortlist(candidateId: number): Promise<void> {
    const response = await this.page.request.put(
      `/web/index.php/api/v2/recruitment/candidates/${candidateId}/shortlist`,
      { data: { note: '' } },
    );
    if (!response.ok()) {
      throw new Error(`Could not shortlist candidate ${candidateId}: ${response.status()}`);
    }
  }

  async assignJobTitle(empNumber: number, jobTitleId: number): Promise<void> {
    const response = await this.page.request.put(
      `/web/index.php/api/v2/pim/employees/${empNumber}/job-details`,
      { data: { jobTitleId } },
    );
    if (!response.ok()) {
      throw new Error(`Could not assign job title to ${empNumber}: ${response.status()}`);
    }
  }

  async assignSupervisor(empNumber: number, supervisor: number): Promise<void> {
    await apiPost(this.page, `/pim/employees/${empNumber}/supervisors`, {
      empNumber: supervisor,
      reportingMethodId: 1,
    });
  }

  async kpi(jobTitleId: number): Promise<void> {
    await apiPost(this.page, '/performance/kpis', {
      title: `AutoKPI ${uniqueSuffix()}`,
      jobTitleId,
      minRating: 0,
      maxRating: 100,
      isDefault: false,
    });
  }

  async review(empNumber: number, reviewer: number): Promise<void> {
    await apiPost(this.page, '/performance/manage/reviews', {
      empNumber,
      reviewerEmpNumber: reviewer,
      startDate: currentYearDate(2, 1),
      endDate: currentYearDate(3, 31),
      dueDate: currentYearDate(4, 30),
      activate: false,
    });
  }

  async tracker(empNumber: number, reviewer: number): Promise<NamedRecord> {
    const name = `AutoTracker ${uniqueSuffix()}`;
    const { id } = await apiPost<IdRecord>(this.page, '/performance/config/trackers', {
      trackerName: name,
      empNumber,
      reviewerEmpNumbers: [reviewer],
    });
    this.trackerIds.push(id);
    return { id, name };
  }

  async cleanup(): Promise<void> {
    for (const empNumber of this.employeeIds) {
      await this.purge('/performance/manage/reviews', `?empNumber=${empNumber}&includeEmployees=onlyCurrent`);
      await this.purge('/performance/config/trackers', `?empNumber=${empNumber}`);
    }
    await this.remove('/performance/config/trackers', this.trackerIds);
    await this.remove('/recruitment/candidates', this.candidateIds);
    for (const jobTitleId of this.jobTitleIds) {
      await this.purge('/recruitment/vacancies', `?jobTitleId=${jobTitleId}`);
      await this.purge('/performance/kpis', `?jobTitleId=${jobTitleId}`);
    }
    await this.remove('/admin/job-titles', this.jobTitleIds);
    for (const empNumber of this.employeeIds) {
      await deleteEmployee(this.page, empNumber);
    }
  }

  private async purge(path: string, query: string): Promise<void> {
    const records = await apiGet<IdRecord[]>(this.page, `${path}${query}`);
    await this.remove(path, records.map((record) => record.id));
  }

  // A tracker can already be gone with its employee; a second delete would fail the whole cleanup.
  private async remove(path: string, ids: number[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }
    try {
      await apiDelete(this.page, path, ids);
    } catch (error) {
      console.warn(`[RecPerfSandbox]-Could not delete ${path} ${ids.join()}: ${String(error)}`);
    }
  }

  private async rememberCandidate(response: Response): Promise<void> {
    if (response.request().method() !== 'POST' || !response.url().endsWith('/recruitment/candidates') || !response.ok()) {
      return;
    }
    const body = (await response.json()) as { data: IdRecord };
    this.candidateIds.push(body.data.id);
  }
}
