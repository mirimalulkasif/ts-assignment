import { expect, test } from '@playwright/test';
import { fillAccount, openSignup, uniqueNickname, validPassword } from './signup';

test('invalid email is rejected', async ({ page }) => {
  const email = 'not-an-email';
  const nickname = uniqueNickname();
  const password = validPassword;

  await openSignup(page);
  await fillAccount(page, { email, password, nickname });

  const url = page.url();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(url);
  await expect(page.getByRole('textbox', { name: 'Email' })).toHaveJSProperty(
    'validationMessage',
    "Please include an '@' in the email address. 'not-an-email' is missing an '@'.",
  );
});
