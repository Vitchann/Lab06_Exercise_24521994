import { expect, test } from '@playwright/test';

test('shows the evidence feed in credential-free demo mode', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /evidence deserves to be seen/i })).toBeVisible();
  await expect(page.getByText('DEMO MODE')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Latest evidence' })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(2);
});

test('opens the accessible sign-in dialog', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /sign in/i }).click();
  const dialog = page.getByRole('dialog', { name: 'Welcome back' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Email address')).toBeVisible();
  await expect(dialog.getByLabel('Password')).toBeVisible();
});
