import { expect, test } from '@playwright/test';
import { fillAccount, openSignup, uniqueNickname, validPassword, verificationCodeBox } from './signup';

const rejected = [
  'Please enter an email.',
  'Please enter a password.',
  'Please enter a nickname.',
  'Please select a state.',
  'Password must be at least 8 characters.',
  "Can't contain special characters or spaces.",
];

test('valid registration reaches the 6-digit code page', async ({ page }) => {
  const email = `t06${Date.now()}@example.com`;
  const nickname = uniqueNickname();
  const password = validPassword;

  await openSignup(page);
  await fillAccount(page, { email, password, nickname });
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/email-verification\/otp/);
  const current = new URL(page.url());
  expect(current.pathname).toBe('/email-verification/otp');
  expect(current.searchParams.get('email')).toBe(email);
  expect(current.searchParams.get('firstName')).toBe('null');
  expect(current.searchParams.get('token')).toBeTruthy();
  expect(current.searchParams.get('otpToken')).toBeTruthy();

  await expect(page.getByRole('heading')).toHaveCount(0);
  await expect(page.getByText('Before matching with a provider, verify your email')).toBeVisible();
  await expect(page.getByText(`We sent a one-time code to ${email}`)).toBeVisible();
  for (let index = 1; index <= 6; index += 1) {
    await expect(verificationCodeBox(page, index)).toBeVisible();
  }
  await expect(page.getByText('verification link')).toHaveCount(0);
  for (const sentence of rejected) {
    await expect(page.getByText(sentence)).toHaveCount(0);
  }
});
