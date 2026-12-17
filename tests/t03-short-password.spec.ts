import { expect, test } from '@playwright/test';

test('short password is rejected', async ({ page }) => {
  const domains = (await (await fetch('https://api.mail.tm/domains')).json()) as {
    'hydra:member': { domain: string; isActive: boolean }[];
  };
  const domain = domains['hydra:member'].find((item) => item.isActive);
  if (!domain) throw new Error('mail.tm returned no active domain');

  const email = `t03${Date.now()}@${domain.domain}`;
  const created = await fetch('https://api.mail.tm/accounts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address: email, password: 'Inboxpass1234' }),
  });
  if (!created.ok) throw new Error(`mail.tm account failed: ${created.status}`);

  await page.goto('/signup/autoswitchpt');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill('short1');
  await page.getByRole('textbox', { name: 'Nickname' }).fill(`T${Date.now().toString().slice(-6)}`);
  await page.getByRole('textbox', { name: 'State' }).click();
  await page.getByText('Alabama', { exact: true }).click();

  const url = page.url();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(url);
  await expect(page.getByText('Password must be at least 8 characters.')).toBeVisible();
});
