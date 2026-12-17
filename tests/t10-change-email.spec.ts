import { expect, test } from '@playwright/test';
import { fillAccount, openSignup, uniqueNickname, validPassword } from './signup';

test('change the registered email on the verification page', async ({ page }) => {
  const email = `t10${Date.now()}@example.com`;
  const newEmail = `t10b${Date.now()}@example.com`;
  const nickname = uniqueNickname();
  const password = validPassword;

  await openSignup(page);
  await fillAccount(page, { email, password, nickname });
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
