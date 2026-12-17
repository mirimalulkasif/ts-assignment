import { expect, test, type Page } from '@playwright/test';

async function countrySize(page: Page) {
  const box = await page.locator('[data-qa="countryDropdown"]').boundingBox();
  if (!box) throw new Error('country control not found');
  return { width: Math.round(box.width), height: Math.round(box.height) };
}

async function chooseCountry(page: Page, name: string) {
  const country = page.getByRole('textbox', { name: 'Country' });
  await country.click();
  await country.fill(name);
  await page.locator('[class*="-option"]').getByText(name, { exact: true }).click();
}

test('the state list follows the country and the country control changes size', async ({ page }) => {
  await page.goto('/signup/autoswitchpt');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  const country = page.locator('[data-qa="countryDropdown"]');
  await expect(country).toContainText('United States');
  expect(await countrySize(page)).toEqual({ width: 167, height: 55 });
  await page.getByRole('textbox', { name: 'State' }).click();
  await expect(page.getByText('Alabama', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');

  const france = 'France';
  await chooseCountry(page, france);
  await expect(page.locator('[data-qa="stateDropdown"]')).toHaveCount(0);
  await expect(country).toContainText('France');
  expect(await countrySize(page)).toEqual({ width: 335, height: 55 });

  const unitedStates = 'United States';
  await chooseCountry(page, unitedStates);
  await expect(country).toContainText('United States');
  expect(await countrySize(page)).toEqual({ width: 167, height: 55 });
  await page.getByRole('textbox', { name: 'State' }).click();
  await expect(page.getByText('Alabama', { exact: true })).toBeVisible();
});
