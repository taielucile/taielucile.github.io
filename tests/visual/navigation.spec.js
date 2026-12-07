const { test, expect } = require('@playwright/test');

const revision = process.env.GITHUB_SHA || 'ux';
const fresh = path => `${path}?qa=${revision}`;

test('paired homepage actions stay the same height on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(fresh('/'));
  await page.evaluate(() => document.fonts.ready);
  const primary = await page.locator('.hero-links .primary-action').boundingBox();
  const secondary = await page.locator('.hero-links .secondary-action').boundingBox();
  expect(primary).not.toBeNull();
  expect(secondary).not.toBeNull();
  expect(Math.abs(primary.height - secondary.height)).toBeLessThanOrEqual(1);
  expect(Math.abs(primary.y - secondary.y)).toBeLessThanOrEqual(1);
});

for (const width of [320, 390]) {
  test(`mobile navigation opens, closes, and follows links at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(fresh('/'));
    const menu = page.getByRole('button', { name: /Menu/ });
    const navigation = page.getByRole('navigation', { name: 'Primary navigation' });
    await expect(menu).toBeVisible();
    await expect(navigation).toBeHidden();
    await menu.focus();
    await page.keyboard.press('Enter');
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(navigation).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(navigation.getByRole('link', { name: 'Research', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeFocused();
    await menu.click();
    await navigation.getByRole('link', { name: 'Research', exact: true }).click();
    await expect(page).toHaveURL(/research\.html/);
    await expect(page.locator('#primary-nav a[aria-current="page"]')).toHaveText('Research');
    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeHidden();
  });
}

test('home leads to visible research and directly to the published article', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(fresh('/'));
  await page.getByRole('link', { name: 'View research' }).click();
  await expect(page).toHaveURL(/#selected-research$/);
  const selected = page.getByRole('heading', { name: 'Selected research' });
  await expect(selected).toBeInViewport();
  const titleTop = await selected.evaluate(el => el.getBoundingClientRect().top);
  const headerBottom = await page.locator('.site-header').evaluate(el => el.getBoundingClientRect().bottom);
  expect(titleTop).toBeGreaterThanOrEqual(headerBottom);
  await expect(page.getByRole('link', { name: 'Read the article' })).toHaveAttribute('href', 'https://doi.org/10.3390/educsci16010005');
});

test('desktop navigation and current research are readily available', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(fresh('/research.html'));
  await expect(page.getByRole('button', { name: /Menu/ })).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
  const details = page.locator('.thesis-detail');
  await expect(details).not.toHaveAttribute('open', '');
  const summary = details.locator('summary');
  await summary.focus();
  await page.keyboard.press('Space');
  await expect(details).toHaveAttribute('open', '');
  await expect(details).toContainText('cannot establish whether a particular identification was appropriate');
  await page.keyboard.press('Enter');
  await expect(details).not.toHaveAttribute('open', '');
  const contents = page.getByRole('navigation', { name: 'On this page' });
  const earlyServices = contents.getByRole('link', { name: 'Early services' });
  await earlyServices.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#who-gets-help$/);
  await expect(page.locator('#who-gets-help')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Racial and Socioeconomic Differences in Reported Developmental-Service Initiation Before Age Three' })).toBeInViewport();
  await expect(page.locator('footer').getByRole('link', { name: 'Research methods' })).toHaveAttribute('href', 'methods.html');
});

test('navigation remains available without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 740 } });
  const page = await context.newPage();
  await page.goto(new URL(fresh('/'), baseURL).href);
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'CV', exact: true })).toBeVisible();
  await context.close();
});

test('contents and skip links move keyboard focus to visible destinations on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [path, link, target] of [
    ['/publications.html', 'Public scholarship', '#public-scholarship'],
    ['/cv.html', 'Education', '#cv-education']
  ]) {
    await page.goto(fresh(path));
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
    await page.getByRole('navigation', { name: 'On this page' }).getByRole('link', { name: link, exact: true }).focus();
    await page.keyboard.press('Enter');
    const section = page.locator(target);
    await expect(section).toBeFocused();
    const headingTop = await section.getByRole('heading', { level: 2 }).evaluate(el => el.getBoundingClientRect().top);
    const headerBottom = await page.locator('.site-header').evaluate(el => el.getBoundingClientRect().bottom);
    expect(headingTop).toBeGreaterThanOrEqual(headerBottom);
  }
});
