import { existsSync } from 'node:fs';
import path from 'node:path';
import { test as setup } from '@playwright/test';

// This app only offers Google/GitHub sign-in (see components/login-form.tsx),
// so there's no email/password Playwright can submit itself. Instead this
// runs headed once, a human completes the OAuth flow, and the resulting
// session is cached at authFile for every later run — see
// playwright.config.ts's 'chromium' project, which loads it as storageState.
const authFile = path.join(__dirname, '../playwright/.auth/user.json');

setup('authenticate', async ({ page }) => {
  if (existsSync(authFile)) {
    // Already signed in from a previous run — nothing to do.
    return;
  }

  // Default 30s test timeout isn't enough for a human to click through an
  // OAuth consent screen.
  setup.setTimeout(150_000);

  await page.goto('/login');
  console.log(
    '\n>>> Sign in with Google or GitHub in the opened browser window. ' +
      'Waiting up to 2 minutes for /workspace to load...\n',
  );
  await page.waitForURL('**/workspace**', { timeout: 120_000 });
  await page.context().storageState({ path: authFile });
});
