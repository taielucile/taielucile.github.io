const { test, expect } = require('@playwright/test');

test('footer companions work with a keyboard and fit on a phone', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/about.html');
  const cats=page.getByRole('group',{name:'Diamond, Willow, and Ru'});
  const diamond=cats.getByRole('button',{name:'Pet Diamond'});
  await diamond.scrollIntoViewIfNeeded();
  await expect(diamond).toBeEnabled();
  await diamond.focus();
  await page.keyboard.press('Enter');
  await expect(diamond).toHaveAttribute('data-petted','');
  await expect(cats.locator('.cat-greeting')).toHaveText('Hello from Diamond.');
  await expect(diamond.locator('.pet-heart')).toHaveCSS('opacity','1');
  for (const pet of await cats.getByRole('button').all()) {
    const box=await pet.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(390);
  }
});
