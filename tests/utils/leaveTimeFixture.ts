import { Page, expect as baseExpect } from '@playwright/test';
import { test as base } from '../fixtures/auth.fixture';
import { LoginPage } from '../pages/LoginPage';
import { apiDelete, apiGet, apiPost } from './api';
import { uniqueSuffix } from './data';
import { SeededEmployee, createEmployee, deleteEmployee } from './employeeApi';
import { formatDate, localDate } from './leaveTimeDates';

const API_ROOT = '/web/index.php/api/v2';

export type NamedRecord = { id: number; name: string };

export type SeededProject = {
  customer: NamedRecord;
  project: NamedRecord;
  activity: NamedRecord;
};

export type Seeder = {
  suffix: string;
  dateFormat: () => Promise<string>;
  onCleanup: (step: () => Promise<void>) => void;
  employee: () => Promise<SeededEmployee>;
  essSession: (empNumber: number) => Promise<Page>;
  leaveType: (label: string) => Promise<NamedRecord>;
  removeLeaveTypeByName: (name: string) => Promise<void>;
  entitlement: (empNumber: number, leaveTypeId: number, dates: Date[]) => Promise<void>;
  assignLeave: (empNumber: number, leaveTypeId: number, date: Date) => Promise<void>;
  applyLeave: (essPage: Page, leaveTypeId: number, date: Date) => Promise<void>;
  workingDays: (count: number, offsetDays?: number) => Promise<Date[]>;
  customer: () => Promise<NamedRecord>;
  project: () => Promise<SeededProject>;
  removeProjectByName: (name: string) => Promise<void>;
  timesheet: (essPage: Page, data: SeededProject, submit: boolean) => Promise<void>;
  removeTimesheetRows: (essPage: Page, data: SeededProject) => Promise<void>;
  punch: (essPage: Page, action: 'in' | 'out', time: string, note: string) => Promise<void>;
};

async function send(page: Page, method: 'POST' | 'PUT', path: string, body: Record<string, unknown>): Promise<void> {
  const response = await page.request.fetch(`${API_ROOT}${path}`, { method, data: body });
  baseExpect(response.ok(), `${method} ${path} -> ${response.status()}`).toBeTruthy();
}

async function timezone(page: Page): Promise<{ timezoneOffset: number; timezoneName: string }> {
  return page.evaluate(() => ({
    timezoneOffset: -new Date().getTimezoneOffset() / 60,
    timezoneName: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }));
}

/**
 * Extends the authenticated fixture with a `seed` helper that creates throwaway
 * records and removes them (newest first) when the test ends, pass or fail.
 */
export const test = base.extend<{ seed: Seeder }>({
  seed: async ({ authenticatedPage: admin, browser }, use) => {
    const cleanups: Array<() => Promise<void>> = [];
    const onCleanup = (step: () => Promise<void>): void => {
      cleanups.push(step);
    };
    const suffix = uniqueSuffix();

    const customer = async (): Promise<NamedRecord> => {
      const record = await apiPost<NamedRecord>(admin, '/time/customers', {
        name: `ZZ Cust ${uniqueSuffix()}`,
        description: '',
      });
      onCleanup(() => apiDelete(admin, '/time/customers', [record.id]));
      return record;
    };

    const removeByName = async (path: string, name: string): Promise<void> => {
      const records = await apiGet<NamedRecord[]>(admin, path);
      const ids = records.filter((record) => record.name === name).map((record) => record.id);
      if (ids.length > 0) {
        await apiDelete(admin, path.split('?')[0], ids);
      }
    };

    await use({
      suffix,
      onCleanup,
      customer,
      dateFormat: async () => (await apiGet<{ dateFormat: string }>(admin, '/admin/localization')).dateFormat,
      employee: async () => {
        const employee = await createEmployee(admin);
        onCleanup(() => deleteEmployee(admin, employee.empNumber));
        return employee;
      },
      essSession: async (empNumber) => {
        const username = `ess_${uniqueSuffix()}`;
        const password = `Passw0rd!${uniqueSuffix()}`;
        const { id } = await apiPost<{ id: number }>(admin, '/admin/users', {
          username,
          password,
          status: true,
          userRoleId: 2,
          empNumber,
        });
        onCleanup(() => apiDelete(admin, '/admin/users', [id]));
        const context = await browser.newContext();
        onCleanup(() => context.close());
        const page = await context.newPage();
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.loginWithValidCredentials(username, password);
        return page;
      },
      leaveType: async (label) => {
        const record = await apiPost<NamedRecord>(admin, '/leave/leave-types', {
          name: `ZZ ${label} ${suffix}`,
          situational: false,
        });
        onCleanup(() => apiDelete(admin, '/leave/leave-types', [record.id]));
        return record;
      },
      removeLeaveTypeByName: (name) => removeByName('/leave/leave-types?limit=0', name),
      entitlement: async (empNumber, leaveTypeId, dates) => {
        for (const year of new Set(dates.map((date) => date.getFullYear()))) {
          await apiPost(admin, '/leave/leave-entitlements', {
            empNumber,
            leaveTypeId,
            fromDate: `${year}-01-01`,
            toDate: `${year}-12-31`,
            entitlement: 10,
          });
        }
      },
      assignLeave: async (empNumber, leaveTypeId, date) => {
        const day = formatDate(date);
        await send(admin, 'POST', '/leave/employees/leave-requests', {
          empNumber,
          leaveTypeId,
          fromDate: day,
          toDate: day,
          comment: null,
          duration: { type: 'full_day' },
        });
      },
      applyLeave: async (essPage, leaveTypeId, date) => {
        const day = formatDate(date);
        await send(essPage, 'POST', '/leave/leave-requests', {
          leaveTypeId,
          fromDate: day,
          toDate: day,
          comment: null,
          duration: { type: 'full_day' },
        });
      },
      // Skips weekends and holidays, which OrangeHRM refuses to count as leave days.
      workingDays: async (count, offsetDays = 14) => {
        const week = await apiGet<Record<string, number>>(admin, '/leave/workweek?model=indexed');
        const start = localDate(offsetDays);
        const holidays = new Set<string>();
        for (const year of [start.getFullYear(), start.getFullYear() + 1]) {
          const list = await apiGet<{ date: string }[]>(
            admin,
            `/leave/holidays?fromDate=${year}-01-01&toDate=${year}-12-31`,
          );
          list.forEach((holiday) => holidays.add(holiday.date));
        }
        const days: Date[] = [];
        for (let offset = offsetDays; days.length < count && offset < offsetDays + 90; offset += 1) {
          const date = localDate(offset);
          if (week[String(date.getDay())] !== 8 && !holidays.has(formatDate(date))) {
            days.push(date);
          }
        }
        return days;
      },
      project: async () => {
        const owner = await customer();
        const project = await apiPost<NamedRecord>(admin, '/time/projects', {
          customerId: owner.id,
          name: `ZZ Proj ${uniqueSuffix()}`,
          projectAdminsEmpNumbers: [],
        });
        onCleanup(() => apiDelete(admin, '/time/projects', [project.id]));
        const activity = await apiPost<NamedRecord>(admin, `/time/project/${project.id}/activities`, {
          name: 'Development',
        });
        return { customer: owner, project, activity };
      },
      removeProjectByName: (name) => removeByName('/time/projects?limit=0', name),
      timesheet: async (essPage, data, submit) => {
        const today = formatDate(localDate(0));
        const sheet = await apiPost<{ id: number; startDate: string }>(essPage, '/time/timesheets', { date: today });
        await send(essPage, 'PUT', `/time/timesheets/${sheet.id}/entries`, {
          entries: [
            {
              projectId: data.project.id,
              activityId: data.activity.id,
              dates: { [sheet.startDate]: { duration: '08:00' } },
            },
          ],
          deletedEntries: [],
        });
        if (submit) {
          await send(essPage, 'PUT', `/time/timesheets/${sheet.id}`, { action: 'SUBMIT' });
        }
      },
      // A project with logged time cannot be deleted, even after its employee is gone.
      removeTimesheetRows: async (essPage, data) => {
        const sheets = await apiGet<{ id: number } | { id: number }[]>(
          essPage,
          `/time/timesheets/default?date=${formatDate(localDate(0))}`,
        );
        for (const sheet of Array.isArray(sheets) ? sheets : [sheets]) {
          await send(admin, 'PUT', `/time/employees/timesheets/${sheet.id}/entries`, {
            entries: [],
            deletedEntries: [{ projectId: data.project.id, activityId: data.activity.id }],
          });
        }
      },
      punch: async (essPage, action, time, note) => {
        await send(essPage, action === 'in' ? 'POST' : 'PUT', '/attendance/records', {
          date: formatDate(localDate(0)),
          time,
          note,
          ...(await timezone(essPage)),
        });
      },
    });

    const failures: string[] = [];
    for (const step of cleanups.reverse()) {
      await step().catch((error: Error) => failures.push(error.message));
    }
    if (failures.length > 0) {
      console.warn(`[leaveTimeFixture]-Cleanup incomplete: ${failures.join(' | ')}`);
    }
  },
});
