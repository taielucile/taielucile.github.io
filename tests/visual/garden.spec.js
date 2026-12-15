const { test, expect } = require('@playwright/test');

for (const width of [320, 390, 768, 1440]) {
  test(`notebook links and controls fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const garden = page.locator('.garden');
    await expect(garden.getByRole('heading', { level: 1 })).toContainText('Taiel');
    const links = garden.getByRole('navigation').getByRole('link');
    for (const link of await links.all()) {
      const box = await link.boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    await expect(garden).toHaveAttribute('data-still', '');
    await garden.getByRole('button', { name: 'Play motion' }).click();
    await expect(garden).not.toHaveAttribute('data-still', '');
    await garden.getByRole('button', { name: 'Pause motion' }).click();
    await expect(garden).toHaveAttribute('data-still', '');
    await garden.getByRole('button', { name: 'Change the paper color' }).click();
    await expect(garden).toHaveAttribute('data-paper', 'rose');
    await garden.getByRole('button', { name: 'Change the paper color' }).click();
    await expect(garden).toHaveAttribute('data-paper', 'sage');
    await garden.getByRole('link', { name: /research/i }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#selected-research$/);
    await expect(page.locator('#selected-research')).toBeFocused();
    await expect(page.getByRole('heading', { name: 'Selected research' })).toBeInViewport();
  });
}

test('notebook stays useful without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(baseURL);
  const garden = page.locator('.garden');
  await expect(garden.getByRole('navigation').getByRole('link', { name: /About me/ })).toBeVisible();
  await expect(garden.locator('.desk-tools').getByRole('button')).toHaveCount(0);
  await garden.getByRole('navigation').getByRole('link', { name: /About me/ }).click();
  await expect(page).toHaveURL(/about[.]html$/);
  await context.close();
});

test('animation stops when the scene leaves the viewport', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('.garden')).not.toHaveAttribute('data-still', '');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  const before = await page.locator('.garden-butterfly').getAttribute('style');
  await page.waitForTimeout(300);
  expect(await page.locator('.garden-butterfly').getAttribute('style')).toBe(before);
});

