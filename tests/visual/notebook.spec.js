const {test,expect}=require('@playwright/test');

for(const width of [320,390,768,1440]){
  test(`notebook tabs and page turns work without covering their links at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:1000});
    await page.goto('/');
    const notebook=page.locator('.fieldnotes');
    const research=page.getByRole('tab',{name:'Research',exact:true});
    await research.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab',{name:'Writing',exact:true})).toBeFocused();
    await expect(page.locator('#note-writing')).toBeVisible();
    await expect(page.locator('#note-research')).toBeHidden();
    await expect(page.locator('#note-writing a')).toHaveAttribute('href','https://doi.org/10.3390/educsci16010005');
    const unobstructed=async selector=>{
      await page.locator(selector).scrollIntoViewIfNeeded();
      expect(await page.locator(selector).evaluate(el=>{const b=el.getBoundingClientRect();const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return hit===el||el.contains(hit);})).toBe(true);
    };
    await unobstructed('#note-writing a');
    await page.getByRole('tab',{name:'For fun',exact:true}).click();
    await expect(page.locator('#note-fun')).toBeVisible();
    await unobstructed('#note-fun a');
    await page.getByRole('tab',{name:'For fun',exact:true}).press('Home');
    await expect(research).toBeFocused();
    const original=await notebook.locator('.note-question').textContent();
    await page.getByRole('button',{name:'Turn the page'}).click();
    await expect(notebook.locator('.note-question')).not.toHaveText(original);
    await unobstructed('#note-research a');
  });
}
