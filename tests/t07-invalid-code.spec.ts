import { expect, test } from '@playwright/test';
import {
  enterVerificationCode,
  fillAccount,
  openSignup,
  uniqueNickname,
  validPassword,
  verificationCodeBox,
} from './signup';

test('an invalid verification code is rejected', async ({ page }) => {
  const email = `t07${Date.now()}@example.com`;
  const nickname = uniqueNickname();
  const password = validPassword;
  const code = '000000';

  await openSignup(page);
  await fillAccount(page, { email, password, nickname });
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/email-verification\/otp/);
  await enterVerificationCode(page, code);

  await expect(page).toHaveURL(/\/email-verification\/otp/);
  await expect(page.getByText('Error validating OTP')).toBeVisible();
  for (let index = 1; index <= 6; index += 1) {
    await expect(verificationCodeBox(page, index)).toBeVisible();
  }
});
