const {test,expect}=require('@playwright/test');

test('research lets visitors combine and separate the reporting labels',async({page})=>{
  await page.goto('/research.html');
  const widget=page.locator('.reporting-notebook');
  await expect(widget.locator('.separate-categories')).toBeVisible();
  await widget.getByRole('button',{name:'Combine the categories'}).click();
  await expect(widget.locator('.combined-categories')).toBeVisible();
  await expect(widget.locator('.separate-categories')).toBeHidden();
  await widget.getByRole('button',{name:'Keep them separate'}).click();
  await expect(widget.locator('.separate-categories')).toBeVisible();
});

test('writing copies the published citation',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedCitation=text;}}});});
  await page.goto('/publications.html');
  await page.getByRole('button',{name:'Copy citation'}).click();
  await expect(page.getByRole('button',{name:'Copied',exact:true})).toBeVisible();
  expect(await page.evaluate(()=>window.copiedCitation)).toContain('Education Sciences 16(1):5');
  expect(await page.evaluate(()=>window.copiedCitation)).toContain('Whitfield, Earlisha Jenkins, and Taiel Lucile');
});

test('citation remains available when clipboard permission is unavailable',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw new Error('unavailable');}}});});
  await page.goto('/publications.html');
  await page.getByRole('button',{name:'Copy citation'}).click();
  await expect(page.locator('.citation-text')).toHaveAttribute('open','');
  await expect(page.locator('.citation-text p')).toBeFocused();
});

test('About defaults to the supplied headshot and can show the campus portrait',async({page})=>{
  await page.setViewportSize({width:390,height:1000});
  await page.goto('/about.html');
  const image=page.locator('.about-headshot img');
  await expect(image).toHaveAttribute('src','assets/images/taiel-lucile-headshot.webp');
  await page.getByRole('button',{name:'Stanford',exact:true}).click();
  await expect(image).toHaveAttribute('src','assets/images/taiel-lucile-portrait.jpg');
  await expect(page.locator('.about-headshot figcaption')).toHaveText('Stanford, California');
  await page.getByRole('button',{name:'Headshot',exact:true}).click();
  await expect(image).toHaveAttribute('src','assets/images/taiel-lucile-headshot.webp');
  await expect(page.locator('.about-headshot figcaption')).toBeHidden();
});

test('workflow notebook supports the same keyboard controls as the homepage',async({page})=>{
  await page.goto('/methods.html');
  const tabs=page.getByRole('tablist',{name:'Analysis workflow'});
  await tabs.getByRole('tab',{name:'Source files'}).focus();
  await page.keyboard.press('End');
  await expect(tabs.getByRole('tab',{name:'Output'})).toBeFocused();
  await expect(page.locator('#flow-output')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#flow-analysis')).toBeVisible();
  await page.keyboard.press('Home');
  await expect(page.locator('#flow-source')).toBeVisible();
});

test('news year filters show the right records and restore the full list',async({page})=>{
  await page.goto('/news.html');
  const total=await page.locator('.news-item').count();
  const filter=page.getByRole('group',{name:'Filter news by year'});
  await filter.getByRole('button',{name:'2025',exact:true}).click();
  const years=await page.locator('.news-item:visible time').evaluateAll(items=>items.map(item=>item.dateTime.slice(0,4)));
  expect(years.length).toBeGreaterThan(0);expect(years.every(year=>year==='2025')).toBe(true);
  await filter.getByRole('button',{name:'All years'}).click();
  await expect(page.locator('.news-item:visible')).toHaveCount(total);
});

test('compact CV keeps complete role details in the print version',async({page})=>{
  await page.goto('/cv.html');
  const bullets=page.locator('.cv-position ul').first();
  await page.getByRole('button',{name:'Hide role details'}).click();
  await expect(bullets).toBeHidden();
  await page.emulateMedia({media:'print'});
  await expect(bullets).toBeVisible();
});
