import { expect, test } from '@playwright/test';
import { fillAccount, openSignup, uniqueNickname, validPassword, verificationCodeBox } from './signup';

test('resend the verification code', async ({ page }) => {
  const email = `t08${Date.now()}@example.com`;
  const nickname = uniqueNickname();
  const password = validPassword;

  await openSignup(page);
  await fillAccount(page, { email, password, nickname });
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/email-verification\/otp/);
  await expect(verificationCodeBox(page, 1)).toBeVisible();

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
    await expect(verificationCodeBox(page, index)).toBeVisible();
  }
});
