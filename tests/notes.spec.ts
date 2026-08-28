import { test, expect } from '@playwright/test';

test('create a note from the home page and see it survive a refresh', async ({ page }) => {
  const title = `[playwright] Happy path ${Date.now()}`;
  const body = 'Created by the Playwright happy-path test.';

  // Home page has no note-taking UI of its own — it links into The Index
  // (/workspace/notes), which is where notes actually live.
  await page.goto('/');
  await page.getByRole('link', { name: 'The Index' }).click();
  await expect(page.getByRole('heading', { name: 'Note Index' })).toBeVisible();

  await page.getByLabel('Title').fill(title);
  await page.getByLabel('Body').fill(body);
  await page.getByRole('button', { name: 'File note' }).click();

  const noteHeading = page.getByRole('heading', { name: title });
  await expect(noteHeading).toBeVisible();

  await page.reload();
  await expect(noteHeading).toBeVisible();

  // Clean up: don't leave test notes behind in the real archive.
  const noteCard = page.locator('li', { has: noteHeading });
  await noteCard.getByRole('button', { name: 'Delete' }).click();
  await expect(noteHeading).not.toBeVisible();
});
