import { expect, type Locator, type Page } from '@playwright/test';

export const validPassword = 'Abcdefgh1234';

export function uniqueNickname(): string {
  return `T${Date.now().toString().slice(-6)}`;
}

export async function openSignup(page: Page) {
  await page.goto('/signup/autoswitchpt');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
}

export async function fillAccount(
  page: Page,
  account: { email: string; password: string; nickname: string },
) {
  await page.getByRole('textbox', { name: 'Email' }).fill(account.email);
  await page.getByRole('textbox', { name: 'Password' }).fill(account.password);
  await page.getByRole('textbox', { name: 'Nickname' }).fill(account.nickname);
  await page.getByRole('textbox', { name: 'State' }).click();
  await page.getByText('Alabama', { exact: true }).click();
}

export function verificationCodeBox(page: Page, index: number): Locator {
  return page.getByRole('textbox', { name: `Input verification code ${index}` });
}

export async function enterVerificationCode(page: Page, code: string) {
  for (let index = 1; index <= 6; index += 1) {
    const digit = code[index - 1];
    await verificationCodeBox(page, index).fill(digit);
  }
}

type MailList = { 'hydra:member': { id: string }[] };
type MailBody = { text: string };

export async function verificationMessage(token: string): Promise<string> {
  let text = '';
  await expect
    .poll(
      async () => {
        const list = (await (
          await fetch('https://api.mail.tm/messages', {
            headers: { Authorization: `Bearer ${token}` },
          })
        ).json()) as MailList;
        const first = list['hydra:member'][0];
        if (!first) return false;
        const message = (await (
          await fetch(`https://api.mail.tm/messages/${first.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
        ).json()) as MailBody;
        text = message.text;
        return true;
      },
      { timeout: 30_000 },
    )
    .toBe(true);
  return text;
}
