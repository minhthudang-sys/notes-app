import { test, expect } from '@playwright/test';

test('create a new note and see it in the notes list', async ({ page }) => {
  const title = `[playwright] Create ${Date.now()}`;
  const body = 'Created by the Playwright create test.';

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

  // Clean up: don't leave test notes behind in the real archive.
  const noteCard = page.locator('li', { has: noteHeading });
  await noteCard.getByRole('button', { name: 'Delete' }).click();
  await expect(noteHeading).not.toBeVisible();
});

test('edit a note body and see the change survive a refresh', async ({ page }) => {
  const title = `[playwright] Edit ${Date.now()}`;
  const originalBody = 'Original body, will be edited.';
  const editedBody = `Edited body ${Date.now()}`;

  await page.goto('/workspace/notes');
  await expect(page.getByRole('heading', { name: 'Note Index' })).toBeVisible();

  await page.getByLabel('Title').fill(title);
  await page.getByLabel('Body').fill(originalBody);
  await page.getByRole('button', { name: 'File note' }).click();

  const noteHeading = page.getByRole('heading', { name: title });
  const noteCard = page.locator('li', { has: noteHeading });
  await expect(noteHeading).toBeVisible();

  // Open the note for editing and change its body. Once editing starts, the
  // heading becomes a text input, so the heading-based noteCard locator no
  // longer matches — re-scope to the one card with a Save button, since
  // only the note being edited has one.
  await noteCard.getByRole('button', { name: 'Edit' }).click();
  const editingCard = page.locator('li').filter({ has: page.getByRole('button', { name: 'Save' }) });
  await editingCard.getByLabel('Body').fill(editedBody);
  await editingCard.getByRole('button', { name: 'Save' }).click();

  await expect(noteCard.getByText(editedBody)).toBeVisible();

  await page.reload();
  await expect(noteHeading).toBeVisible();
  await expect(noteCard.getByText(editedBody)).toBeVisible();

  // Clean up: don't leave test notes behind in the real archive.
  await noteCard.getByRole('button', { name: 'Delete' }).click();
  await expect(noteHeading).not.toBeVisible();
});

test('delete a note and confirm it stays gone after a refresh', async ({ page }) => {
  const title = `[playwright] Delete ${Date.now()}`;

  await page.goto('/workspace/notes');
  await expect(page.getByRole('heading', { name: 'Note Index' })).toBeVisible();

  await page.getByLabel('Title').fill(title);
  await page.getByRole('button', { name: 'File note' }).click();

  const noteHeading = page.getByRole('heading', { name: title });
  const noteCard = page.locator('li', { has: noteHeading });
  await expect(noteHeading).toBeVisible();

  await noteCard.getByRole('button', { name: 'Delete' }).click();
  await expect(noteHeading).not.toBeVisible();

  await page.reload();
  await expect(noteHeading).not.toBeVisible();
});
