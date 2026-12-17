import { expect, test } from '@playwright/test';

test('a valid mail.tm code completes registration', async ({ page }) => {
  const domains = (await (await fetch('https://api.mail.tm/domains')).json()) as {
    'hydra:member': { domain: string; isActive: boolean }[];
  };
  const domain = domains['hydra:member'].find((item) => item.isActive);
  if (!domain) throw new Error('mail.tm returned no active domain');

  const email = `t09${Date.now()}@${domain.domain}`;
  const inboxPassword = 'Inboxpass1234';
  const nickname = `T${Date.now().toString().slice(-6)}`;
  const password = 'Abcdefgh1234';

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

  await page.goto('/signup/autoswitchpt');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('textbox', { name: 'Nickname' }).fill(nickname);
  await page.getByRole('textbox', { name: 'State' }).click();
  await page.getByText('Alabama', { exact: true }).click();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/email-verification\/otp/);

  let text = '';
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const list = (await (
      await fetch('https://api.mail.tm/messages', {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).json()) as { 'hydra:member': { id: string }[] };
    const first = list['hydra:member'][0];
    if (first) {
      const message = (await (
        await fetch(`https://api.mail.tm/messages/${first.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
      ).json()) as { text: string };
      text = message.text;
      break;
    }
    await page.waitForTimeout(2_000);
  }

  const match = text.match(/This code will expire after 10 minutes\.\s+(\d{6})/);
  if (!match) throw new Error('verification code not found');
  const code = match[1];
  for (let index = 1; index <= 6; index += 1) {
    const digit = code[index - 1];
    await page.getByRole('textbox', { name: `Input verification code ${index}` }).fill(digit);
  }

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
});
