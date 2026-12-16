import { test, expect } from './fixtures';
import { waitForI18n } from './helpers';

// The page is read by recruiters: who he is first, then the proof (public work), then the detail.
const ORDER = ['about', 'projects', 'experience', 'stack', 'education', 'contact'];

test('sections and nav follow the same order, numbered 00 to 05', async ({ page }) => {
  await page.goto('/?lang=en');
  await waitForI18n(page);
  expect(await page.$$eval('section[id]:not(#hero)', (s) => s.map((e) => e.id))).toEqual(ORDER);
  expect(await page.$$eval('.nav-links > li > a', (a) => a.map((e) => e.getAttribute('href')!.slice(1)))).toEqual(ORDER.slice(0, -1));
  expect((await page.locator('.section-label').allTextContents()).map((t) => t.slice(0, 2))).toEqual(['00', '01', '02', '03', '04', '05']);
});

test('jobs start closed with a one-line summary, which gives way to the details when opened', async ({ page }) => {
  await page.goto('/?lang=en');
  await waitForI18n(page);
  await expect(page.locator('.exp-card.open')).toHaveCount(0);
  for (const summary of await page.locator('.exp-summary').all()) await expect(summary).toBeVisible();
  const first = page.locator('.exp-card').first();
  await first.locator('.exp-header').click();
  await expect(first.locator('.exp-toggle')).toHaveAttribute('aria-expanded', 'true');
  await expect(first.locator('.exp-summary')).toBeHidden();
  await expect(first.locator('.exp-theme h4')).toHaveText(['Product', 'AI & quality', 'Security', 'Infrastructure & migration']);
});

for (const lang of ['en', 'fr']) {
  test.describe(`first screen of a 375x812 phone (${lang})`, () => {
    test.use({ viewport: { width: 375, height: 812 } });
    test('shows name, pitch, availability and both buttons without scrolling', async ({ page }) => {
      await page.goto(`/?lang=${lang}`);
      await waitForI18n(page);
      for (const sel of ['.hero-name', '.hero-desc', '.hero-availability', '#hero .btn-filled', '#hero .hero-cv-link']) await expect(page.locator(sel)).toBeInViewport({ ratio: 1 });
    });
  });
}
