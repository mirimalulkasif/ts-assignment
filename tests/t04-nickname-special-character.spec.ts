import { expect, test } from '@playwright/test';

test('a nickname with a special character is rejected', async ({ page }) => {
  await page.goto('/signup/autoswitchpt');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  const email = 't04@example.com';
  const nickname = 'Ab!';
  const password = 'Abcdefgh1234';
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('textbox', { name: 'Nickname' }).fill(nickname);
  await page.getByRole('textbox', { name: 'State' }).click();
  await page.getByText('Alabama', { exact: true }).click();

  const url = page.url();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(url);
  await expect(page.getByText("Can't contain special characters or spaces.")).toBeVisible();
});
