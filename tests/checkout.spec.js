import { mkdir, writeFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

async function openAnnualCheckout(page, version) {
  const url = new URL('../checkout.html', import.meta.url);
  url.searchParams.set('version', version);
  await page.goto(url.href);
  await page.getByRole('radio', { name: 'Annual' }).check();
}

test('the annual price is unchanged', async ({ page }) => {
  for (const version of ['before', 'after']) {
    await openAnnualCheckout(page, version);
    await expect(page.getByTestId('total')).toHaveText('$120.00');
    await expect(page.getByText('Renews annually on January 1, 2028.')).toBeVisible();
  }
});

async function capture(page, version) {
  await openAnnualCheckout(page, version);
  const terms = page.getByTestId('terms');
  await expect(terms).toBeVisible();
  const card = page.getByRole('main');
  const screenshot = await card.screenshot({ animations: 'disabled' });
  await writeFile(`evidence/${version}.png`, screenshot);
  return {
    image: PNG.sync.read(screenshot),
    total: await page.getByTestId('total').innerText(),
    terms: await terms.innerText(),
    // A second comparison isolates any unexpected changes outside the terms.
    masked: await card.screenshot({ animations: 'disabled', mask: [terms] }),
  };
}

test('only the cancellation promise changed', async ({ page }) => {
  await mkdir('evidence', { recursive: true });
  const before = await capture(page, 'before');
  const after = await capture(page, 'after');
  const { width, height } = before.image;
  expect(after.image.width).toBe(width);
  expect(after.image.height).toBe(height);

  const diff = new PNG({ width, height });
  const changedPixels = pixelmatch(before.image.data, after.image.data, diff.data, width, height, {
    threshold: 0.1,
    includeAA: true,
    alpha: 0.45,
    diffColor: [211, 31, 61],
  });
  await writeFile('evidence/diff.png', PNG.sync.write(diff));
  const review = {
    before: { total: before.total, terms: before.terms },
    after: { total: after.total, terms: after.terms },
    changedPixels,
    width,
    height,
  };
  await writeFile('evidence/review.json', JSON.stringify(review, null, 2) + '\n');
  console.log(review);

  // This fixture deliberately contains a change. Passing means we caught it.
  expect(before.terms).toBe('Cancel anytime from billing settings.');
  expect(after.terms).toBe('Contact support to review cancellation eligibility before renewal.');
  expect(changedPixels).toBeGreaterThan(0);
  expect(after.masked.equals(before.masked), 'Unexpected change outside the cancellation terms').toBe(true);
});

test('buyers can review the terms at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const version of ['before', 'after']) {
    await openAnnualCheckout(page, version);
    const terms = page.getByTestId('terms');
    await expect(terms).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.getByRole('button', { name: 'Review order' }).click();
    const review = page.getByRole('dialog');
    await expect(review).toContainText(await terms.innerText());
    await page.keyboard.press('Escape');
    await expect(review).toBeHidden();
  }
});
