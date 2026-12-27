import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// A fixed date keeps the "In season" badges the same in every run (December).
const TODAY = new Date(2026, 11, 27, 10, 0);

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(TODAY);
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('sm-lang', '"en"');
      sessionStorage.setItem('seeded', '1');
    }
  });
});

async function expectAccessible(page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
  ).toEqual([]);
}

async function expectNoOverflow(page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

const PAGES = ['#/', '#/produce', '#/today', '#/bulk', '#/visit', '#/about', '#/help', '#/nope'];

for (const lang of ['mr', 'hi', 'en']) {
  test(`pages are accessible and fit the screen in ${lang}`, async ({ page }) => {
    await page.addInitScript((l) => localStorage.setItem('sm-lang', JSON.stringify(l)), lang);
    for (const hash of PAGES) {
      await page.goto(hash);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expectAccessible(page);
      await expectNoOverflow(page);
    }
  });
}

test('pages fit a 320px screen in every language', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const lang of ['mr', 'hi', 'en']) {
    await page.goto('#/');
    await page.evaluate((l) => localStorage.setItem('sm-lang', JSON.stringify(l)), lang);
    for (const hash of PAGES) {
      await page.goto(hash);
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expectNoOverflow(page);
    }
  }
});

test('header fits between the menu button and wide screens', async ({ page }) => {
  await page.goto('#/');
  for (const width of [1000, 1081, 1180, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const lang of ['mr', 'hi', 'en']) {
      await page.evaluate((l) => localStorage.setItem('sm-lang', JSON.stringify(l)), lang);
      await page.reload();
      const inner = page.locator('.site-header__inner');
      const fits = await inner.evaluate((el) => el.scrollWidth <= el.clientWidth);
      expect(fits, `${lang} at ${width}px`).toBe(true);
      await expectNoOverflow(page);
    }
  }
});

test('Marathi is the default language', async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('sm-lang'));
  await page.goto('#/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'mr');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('शेतातली ताजी भाजी, रोज');
});

test('visitor can search and filter vegetables', async ({ page }) => {
  await page.goto('#/');
  await page.getByRole('link', { name: /Leafy greens/ }).click();
  await expect(page).toHaveURL(/#\/produce\?cat=leafy/);
  await expect(page.getByRole('button', { name: 'Leafy greens' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: 'All' }).click();
  await page.getByLabel('Search vegetables and fruits').fill('मटर');
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Green peas']);
  await expect(page.getByText('In season')).toBeVisible();
  await expectAccessible(page);
});

test('visitor can preview a bulk enquiry', async ({ page }) => {
  await page.goto('#/');
  await page.getByRole('link', { name: 'Send a bulk enquiry' }).click();
  await page.getByRole('button', { name: 'Preview enquiry' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByLabel('Name')).toBeFocused();
  await expectAccessible(page);

  await page.getByLabel('Name').fill('Asha Patil');
  await page.getByLabel('Mobile number').fill('98765 43210');
  await page.getByLabel('Order for').selectOption('hotel');
  await page.getByLabel('Needed on (optional)').fill('2026-12-31');
  await page.getByLabel('Vegetables and quantity').fill('Onion 20 kg, tomato 10 kg');
  await page.getByRole('button', { name: 'Preview enquiry' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Enquiry ready' })).toBeVisible();
  const message = page.locator('.message-preview pre');
  await expect(message).toContainText('For: Hotel, mess or restaurant');
  await expect(message).toContainText('Needed on: Thu, 31 Dec');
  await expect(message).toContainText('Onion 20 kg, tomato 10 kg');
  await expectAccessible(page);
});

test('mobile menu opens and closes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'menu button shows on small screens');
  await page.goto('#/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('link', { name: 'Fresh today' }).first().click();
  await expect(page).toHaveURL(/#\/today/);
  await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
});
