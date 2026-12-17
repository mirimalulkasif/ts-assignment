import { expect, test, type Page } from '@playwright/test';
import {
  enterVerificationCode,
  fillAccount,
  openSignup,
  uniqueNickname,
  validPassword,
  verificationMessage,
} from './signup';

const inboxPassword = 'Inboxpass1234';

async function createInbox(): Promise<{ email: string; token: string }> {
  const domains = (await (await fetch('https://api.mail.tm/domains')).json()) as {
    'hydra:member': { domain: string; isActive: boolean }[];
  };
  const domain = domains['hydra:member'].find((item) => item.isActive);
  if (!domain) throw new Error('mail.tm returned no active domain');

  const email = `t09${Date.now()}@${domain.domain}`;
  const created = await fetch('https://api.mail.tm/accounts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address: email, password: inboxPassword }),
  });
  if (!created.ok) throw new Error(`mail.tm account failed: ${created.status}`);

  const tokenResponse = await fetch('https://api.mail.tm/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address: email, password: inboxPassword }),
  });
  const token = ((await tokenResponse.json()) as { token: string }).token;
  return { email, token };
}

function verificationCode(text: string): string {
  const match = text.match(/This code will expire after 10 minutes\.\s+(\d{6})/);
  if (!match) throw new Error('verification code not found');
  return match[1];
}

async function expectRegistrationSucceeded(page: Page) {
  const provider = page.getByText('thrilled to introduce you to your provider');
  const account = page.getByText('Account', { exact: true });
  await expect(provider.or(account)).toBeVisible();

  if (await provider.isVisible()) {
    await expect(page).toHaveURL(/\/room\/\d+\/onboarding\/meet-your-provider$/);
    await expect(page.getByText('AutoSwitchPT', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Profile' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Availability' })).toBeVisible();
  } else {
    await expect(page).toHaveURL(/\/home$/);
    for (const label of ['Home', 'Sessions', 'Messages', 'Journey', 'Help', 'Account']) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }
  }
}

test('a valid mail.tm code completes registration', async ({ page }) => {
  const { email, token } = await createInbox();
  const nickname = uniqueNickname();
  const password = validPassword;

  await openSignup(page);
  await fillAccount(page, { email, password, nickname });
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/email-verification\/otp/);

  const code = verificationCode(await verificationMessage(token));
  await enterVerificationCode(page, code);
  await expectRegistrationSucceeded(page);
});
