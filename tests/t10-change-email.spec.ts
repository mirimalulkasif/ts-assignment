import { expect, test } from '@playwright/test';

test('change the registered email on the verification page', async ({ page }) => {
  const email = `t10${Date.now()}@example.com`;
  const newEmail = `t10b${Date.now()}@example.com`;
  const nickname = `T${Date.now().toString().slice(-6)}`;
  const password = 'Abcdefgh1234';

  await page.goto('/signup/autoswitchpt');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('textbox', { name: 'Nickname' }).fill(nickname);
  await page.getByRole('textbox', { name: 'State' }).click();
  await page.getByText('Alabama', { exact: true }).click();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/email-verification\/otp/);
  await page.getByRole('button', { name: 'Update email' }).click();

  await expect(page).toHaveURL(/\/email-verification\/change-email/);
  await expect(page.getByText('Change email', { exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: 'New email address', exact: true }).fill(newEmail);
  await page.getByRole('textbox', { name: 'Confirm new email address', exact: true }).fill(newEmail);
  await page.getByRole('button', { name: 'Save & resend email' }).click();

  await expect(page).toHaveURL(/\/email-verification\/sent/);
  await expect(page.getByText(`We sent an email with a verification link to ${newEmail}`)).toBeVisible();
});
