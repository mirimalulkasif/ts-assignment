import { expect, test } from '@playwright/test';

test('invalid email is rejected', async ({ page }) => {
  await page.goto('/signup/autoswitchpt');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  const email = 'not-an-email';
  const nickname = `T${Date.now().toString().slice(-6)}`;
  const password = 'Abcdefgh1234';
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('textbox', { name: 'Nickname' }).fill(nickname);
  await page.getByRole('textbox', { name: 'State' }).click();
  await page.getByText('Alabama', { exact: true }).click();

  const url = page.url();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(url);
  await expect(page.getByRole('textbox', { name: 'Email' })).toHaveJSProperty(
    'validationMessage',
    "Please include an '@' in the email address. 'not-an-email' is missing an '@'.",
  );
});
