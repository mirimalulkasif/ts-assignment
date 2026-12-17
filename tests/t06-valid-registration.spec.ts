import { expect, test } from '@playwright/test';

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
    await expect(page.getByRole('textbox', { name: `Input verification code ${index}` })).toBeVisible();
  }
  await expect(page.getByText('verification link')).toHaveCount(0);
  for (const sentence of rejected) {
    await expect(page.getByText(sentence)).toHaveCount(0);
  }
});
