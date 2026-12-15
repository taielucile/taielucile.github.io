const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const expectedStylesheet = fs.readFileSync('index.html', 'utf8').match(/href="([^"]*styles[.]css[^"]*)"/)[1];

const pages = [
  ['home', '/'],
  ['research', '/research.html'],
  ['writing', '/publications.html'],
  ['methods', '/methods.html'],
  ['news', '/news.html'],
  ['about', '/about.html'],
  ['cv', '/cv.html'],
  ['not-found', '/404.html']
];

const viewports = [
  ['320', { width: 320, height: 740 }],
  ['390', { width: 390, height: 844 }],
  ['768', { width: 768, height: 1024 }],
  ['1440', { width: 1440, height: 1000 }],
  ['1920', { width: 1920, height: 1080 }]
];

for (const [pageName, path] of pages) {
  for (const [widthName, viewport] of viewports) {
    test(`${pageName} @ ${widthName}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(path + '?qa=' + encodeURIComponent(process.env.GITHUB_SHA || 'local'), { waitUntil: 'networkidle' });
      const stylesheet = await page.locator('link[rel="stylesheet"][href*="styles.css"]').getAttribute('href');
      expect(stylesheet.replace(/^\//, '')).toBe(expectedStylesheet);
      await page.evaluate(() => document.fonts && document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width + 1);
      expect(await page.locator('img').evaluateAll(images => images.filter(image => !image.complete || image.naturalWidth === 0).map(image => image.src))).toEqual([]);
      await expect(page.locator('body')).toHaveScreenshot(
        `${pageName}-${widthName}.png`,
        {
          fullPage: true,
          animations: 'disabled',
          caret: 'hide',
          scale: 'css',
          maxDiffPixelRatio: 0.01
        }
      );
    });
  }
}



