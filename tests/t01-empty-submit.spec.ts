import { expect, test } from '@playwright/test';

test('empty submit shows the required messages', async ({ page }) => {
  await page.goto('/signup/autoswitchpt');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  const url = page.url();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(url);
  await expect(page.getByText('Please enter an email.')).toBeVisible();
  await expect(page.getByText('Please enter a password.')).toBeVisible();
  await expect(page.getByText('Please enter a nickname.')).toBeVisible();
  await expect(page.getByText('Please select a state.')).toBeVisible();
});
