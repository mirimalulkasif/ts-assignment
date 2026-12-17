import { expect, test } from '@playwright/test';
import { fillAccount, openSignup, uniqueNickname } from './signup';

test('short password is rejected', async ({ page }) => {
  const email = 't03@example.com';
  const nickname = uniqueNickname();
  const password = 'short1';

  await openSignup(page);
  await fillAccount(page, { email, password, nickname });

  const url = page.url();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(url);
  await expect(page.getByText('Password must be at least 8 characters.')).toBeVisible();
});
