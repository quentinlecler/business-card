import { test, expect } from './fixtures';
import { waitForI18n } from './helpers';

// The page is read by recruiters: who he is (hero), then proof (figures, letter, case studies), then the detail.
const ORDER = ['projects', 'experience', 'stack', 'contact'];

test('sections and nav follow the same order, numbered 01 to 04', async ({ page }) => {
  await page.goto('/?lang=en');
  await waitForI18n(page);
  expect(await page.$$eval('section[id]:not(#hero)', (s) => s.map((e) => e.id))).toEqual(ORDER);
  expect(await page.$$eval('.nav-links > li > a', (a) => a.map((e) => e.getAttribute('href')!.slice(1)))).toEqual(ORDER.slice(0, -1));
  expect((await page.locator('.section-label').allTextContents()).map((t) => t.slice(0, 2))).toEqual(['01', '02', '03', '04']);
});

test('proof comes before description: figures, then the letter, then the three case studies (CLIP first)', async ({ page }) => {
  await page.goto('/?lang=en');
  await waitForI18n(page);
  const order = await page.$$eval('.stats-strip, .letter, .case, .work-card.mini, .cta, #experience', (e) => e.map((x) => x.id || x.className.split(' ')[0]));
  expect(order).toEqual(['stats-strip', 'letter', 'case-clip', 'case-simsy', 'case-doctipro', 'edu-card', 'edu-card', 'edu-card', 'cta', 'experience']);
  await expect(page.locator('.cta a[href="#contact"]')).toHaveCount(1);
});

test('languages, nationalities and education stay on the page', async ({ page }) => {
  await page.goto('/?lang=en');
  await waitForI18n(page);
  const block = page.locator('#experience');
  for (const text of ['French', 'Native', 'English', 'Fluent · C1', 'Belgian and Luxembourg national']) await expect(block.getByText(text, { exact: true })).toHaveCount(1);
  await expect(page.locator('#education .edu-card')).toHaveCount(3);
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
