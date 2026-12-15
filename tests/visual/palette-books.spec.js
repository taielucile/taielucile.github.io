const {test,expect}=require('@playwright/test');

test('a selected palette follows visitors across the whole site',async({page})=>{
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS('background-color','rgb(251, 247, 239)');
  await expect(page.locator('body')).toHaveCSS('color','rgb(61, 53, 64)');
  await expect(page.locator('.desk-scene')).toHaveCSS('background-color','rgb(228, 220, 237)');
  await page.locator('.desk-scene').getByRole('button',{name:'Change site colors'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-palette','rose');
  const wash=await page.locator('.desk-scene').evaluate(el=>getComputedStyle(el).backgroundColor);
  for(const [path,header] of [['/research.html','.pagehead'],['/about.html','.about-intro'],['/publications.html','.pagehead'],['/methods.html','.pagehead'],['/news.html','.pagehead'],['/cv.html','.pagehead']]){
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-palette','rose');
    await expect(page.locator(header)).toHaveCSS('background-color',wash);
  }
  await page.locator('footer').getByRole('button',{name:'Change site colors'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-palette','sage');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-palette','sage');
  await expect(page.locator('footer .palette-label')).toHaveText('Sage & paper');
});

for(const width of [320,390,768,1440]){
  test(`bookshelf remains readable and works from the keyboard at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:1000});
    await page.goto('/about.html');
    const shelf=page.locator('.bookshelf');
    const book=shelf.getByRole('button',{name:'Teaching to Transgress by bell hooks'});
    await book.focus();await page.keyboard.press('Enter');
    await expect(shelf.locator('.book-note h3')).toHaveText('Teaching to Transgress');
    await expect(book).toHaveAttribute('aria-pressed','true');
    await expect(shelf.locator('.book-note a')).toHaveAttribute('href',/routledge/);
    for(const title of await shelf.locator('.book-title').all()){
      expect(await title.evaluate(el=>(()=>{const t=el.getBoundingClientRect(),b=el.closest("button").getBoundingClientRect();return t.left>=b.left-1&&t.right<=b.right+1})())).toBe(true);
    }
  });
}
