import { expect, test } from '@playwright/test';

test('an invalid verification code is rejected', async ({ page }) => {
  const email = `t07${Date.now()}@example.com`;
  const nickname = `T${Date.now().toString().slice(-6)}`;
  const password = 'Abcdefgh1234';
  const digit = '0';

  await page.goto('/signup/autoswitchpt');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('textbox', { name: 'Nickname' }).fill(nickname);
  await page.getByRole('textbox', { name: 'State' }).click();
  await page.getByText('Alabama', { exact: true }).click();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/email-verification\/otp/);
  for (let index = 1; index <= 6; index += 1) {
    await page.getByRole('textbox', { name: `Input verification code ${index}` }).fill(digit);
  }

  await expect(page).toHaveURL(/\/email-verification\/otp/);
  await expect(page.getByText('Error validating OTP')).toBeVisible();
  for (let index = 1; index <= 6; index += 1) {
    await expect(page.getByRole('textbox', { name: `Input verification code ${index}` })).toBeVisible();
  }
});
