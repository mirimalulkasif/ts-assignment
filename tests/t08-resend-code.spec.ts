import { expect, test } from '@playwright/test';

test('resend the verification code', async ({ page }) => {
  const email = `t08${Date.now()}@example.com`;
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
  await expect(page.getByRole('textbox', { name: 'Input verification code 1' })).toBeVisible();

  const resend = page.waitForResponse(
    (response) =>
      response.url().includes('/v2/auth/email-verification/otp/resend') &&
      response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Resend code' }).click();
  const response = await resend;
  expect(response.status()).toBe(200);
  const body = (await response.json()) as { data: { otpToken: string } };
  expect(body.data.otpToken).toBeTruthy();

  await expect(page).toHaveURL(/\/email-verification\/otp/);
  await expect(page.getByRole('button', { name: 'Resend code' })).toBeVisible();
  for (let index = 1; index <= 6; index += 1) {
    await expect(page.getByRole('textbox', { name: `Input verification code ${index}` })).toBeVisible();
  }
});
