import { test } from '../fixtures/auth.fixture';
import { DashboardPage } from '../pages/DashboardPage';

const SIDE_MENU = ['Admin', 'PIM', 'Leave', 'Time', 'Recruitment', 'My Info', 'Performance', 'Dashboard', 'Directory', 'Maintenance', 'Claim', 'Buzz'];
const SHORTCUTS = ['Assign Leave', 'Leave List', 'Timesheets', 'Apply Leave', 'My Leave', 'My Timesheet'];

test.describe('Dashboard', { tag: ['@regression', '@dashboard', '@positive'] }, () => {
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ authenticatedPage }) => {
    dashboardPage = new DashboardPage(authenticatedPage);
  });

  test('Case:dashboard-V01 [TC-DASH-001] Dashboard loads after login', { tag: ['@smoke'] }, async () => {
    await dashboardPage.assertLoaded();
  });

  test('Case:dashboard-V02 [TC-DASH-002] Side navigation menu is visible', { tag: ['@smoke'] }, async () => {
    await dashboardPage.assertSideMenuItems(SIDE_MENU);
  });

  test('Case:dashboard-V03 [TC-DASH-003] Quick Launch widget shows its shortcuts', async () => {
    await dashboardPage.assertQuickLaunchShortcuts(SHORTCUTS);
  });

  test('Case:dashboard-V04 [TC-DASH-004] Time at Work widget is dated for today', async () => {
    await dashboardPage.assertTimeAtWorkCoversDate(new Date());
  });

  test('Case:dashboard-V05 [TC-DASH-005] My Actions widget is displayed', async () => {
    await dashboardPage.assertMyActionsWidget();
  });

  test('Case:dashboard-V06 [TC-DASH-006] Sidebar navigates to the Admin module', { tag: ['@smoke'] }, async () => {
    await dashboardPage.openModule('Admin');

    await dashboardPage.assertModuleLanding('/admin/viewSystemUsers', 'System Users');
  });

  test('Case:dashboard-V07 [TC-DASH-007] Sidebar navigates to the PIM module', { tag: ['@smoke'] }, async () => {
    await dashboardPage.openModule('PIM');

    await dashboardPage.assertModuleLanding('/pim/viewEmployeeList', 'Employee Information');
  });

  test('Case:dashboard-V08 [TC-DASH-008] OrangeHRM logo is displayed in the top-left corner', async () => {
    await dashboardPage.assertLogo();
  });

  test('Case:dashboard-V09 [TC-DASH-009] Buzz feed widget is displayed', async () => {
    await dashboardPage.assertBuzzWidget();
  });

  test('Case:dashboard-V10 [TC-DASH-010] Logged-in user is shown in the header', async () => {
    await dashboardPage.assertUserProfileShown();
  });
});
