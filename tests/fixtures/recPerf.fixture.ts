import { test as base } from './auth.fixture';
import { RecPerfSandbox } from '../utils/recPerfSandbox';

type RecPerfFixtures = {
  sandbox: RecPerfSandbox;
};

export const test = base.extend<RecPerfFixtures>({
  sandbox: async ({ authenticatedPage }, use) => {
    const sandbox = new RecPerfSandbox(authenticatedPage);
    await use(sandbox);
    await sandbox.cleanup();
  },
});
