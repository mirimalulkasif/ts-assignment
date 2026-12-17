import { expect, test } from '@playwright/test';
import { fillAccount, openSignup, validPassword } from './signup';

test('a nickname with a special character is rejected', async ({ page }) => {
  const email = 't04@example.com';
  const nickname = 'Ab!';
  const password = validPassword;

  await openSignup(page);
  await fillAccount(page, { email, password, nickname });

  const url = page.url();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(url);
  await expect(page.getByText("Can't contain special characters or spaces.")).toBeVisible();
});
