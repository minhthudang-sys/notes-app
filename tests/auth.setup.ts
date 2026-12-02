import { existsSync } from 'node:fs';
import path from 'node:path';
import { test as setup, expect } from '@playwright/test';

// This app's own login form is OAuth-only, but Google/GitHub both reject
// sign-in from a Playwright-controlled browser as automated. So this signs
// in with a dedicated email/password test account (PLAYWRIGHT_TEST_EMAIL/
// PASSWORD, e.g. in .env.local) via Supabase's signInWithPassword — the same
// form, just the password path instead of the OAuth buttons — and caches
// the session at authFile for later runs. See playwright.config.ts's
// 'chromium' project, which loads it as storageState.
const authFile = path.join(__dirname, '../playwright/.auth/user.json');

setup('authenticate', async ({ page }) => {
  if (existsSync(authFile)) {
    // Already signed in from a previous run — nothing to do.
    return;
  }

  const email = process.env.PLAYWRIGHT_TEST_EMAIL;
  const password = process.env.PLAYWRIGHT_TEST_PASSWORD;
  if (!email || !password) {
    throw new Error(
      'Set PLAYWRIGHT_TEST_EMAIL and PLAYWRIGHT_TEST_PASSWORD (e.g. in .env.local) to run Playwright auth setup.',
    );
  }

  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Login' }).click();

  await page.waitForURL('**/workspace**', { timeout: 15_000 });
  await expect(page).toHaveURL(/\/workspace/);

  await page.context().storageState({ path: authFile });
});
