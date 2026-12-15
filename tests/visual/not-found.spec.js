const { test, expect } = require('@playwright/test');

test('a missing nested URL keeps working navigation and shared styles', async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await page.goto('/missing/a-page-that-does-not-exist');
  await expect(page.getByRole('heading', { name:'Page not found', exact:true })).toBeVisible();
  await expect(page.locator('.pagehead h1')).toHaveCSS('color','rgb(117, 75, 104)');
  const menu = page.getByRole('button',{ name:/Menu/ });
  await menu.click();
  const nav = page.getByRole('navigation',{ name:'Primary navigation' });
  await expect(nav).toBeVisible();
  await nav.getByRole('link',{ name:'Research',exact:true }).click();
  await expect(page).toHaveURL(/\/research\.html$/);
});

