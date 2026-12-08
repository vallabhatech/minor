import { test, expect } from '@playwright/test';
for (const route of ['/', '/library', '/upload', '/workspace', '/assistant', '/compare', '/explorer', '/settings', '/review']) {
  test('renders ' + route, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(route);
    expect(response?.ok()).toBeTruthy();
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}
test('review screening, evidence, draft and downloads', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Literature Review' }).click();
  await expect(page.getByRole('heading', { name: 'Literature Review' })).toBeVisible();
  await expect(page.getByText('Demonstration mode.', { exact: true })).toBeVisible();
  await page.getByLabel('Research question').fill('How do methods compare?');
  await page.getByLabel('Search title, topic or abstract').fill('no-match-zzzz-123');
  await expect(page.getByText('No matching papers. Try another term.')).toBeVisible();
  await page.getByLabel('Search title, topic or abstract').clear();
  await page.getByRole('button', { name: 'Include matching papers' }).click();
  await page.getByRole('button', { name: 'Evidence matrix' }).click();
  await expect(page.getByRole('table').locator('tbody tr').first()).toBeVisible();
  const csv = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  expect((await csv).suggestedFilename()).toBe('demo-evidence.csv');
  await page.getByRole('button', { name: 'Research gaps' }).click();
  await expect(page.getByText('Reported limitation:', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Review draft' }).click();
  await page.getByRole('button', { name: 'Generate from included papers' }).click();
  await expect(page.getByLabel('Editable draft')).toHaveValue(/Synthetic corpus/);
  const md = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download Markdown' }).click();
  expect((await md).suggestedFilename()).toBe('demo-review.md');
  await page.getByLabel('Research question').fill('Changed question');
  await expect(page.getByRole('button', { name: 'Download Markdown' })).toBeDisabled();
  await page.getByRole('button', { name: 'Evaluation', exact: true }).click();
  await expect(page.getByText('Not measured', { exact: true }).first()).toBeVisible();
});
test('exclude and reset screening', async ({ page }) => {
  await page.goto('/review');
  const decision = page.getByLabel('Decision').first();
  await decision.selectOption('Excluded');
  await page.getByLabel('Exclusion reason').fill('Outside scope');
  await expect(page.getByLabel('Exclusion reason')).toHaveValue('Outside scope');
  await page.getByRole('button', { name: 'Reset screening' }).click();
  await expect(decision).toHaveValue('Pending');
});
