// Run with Playwright available and the portfolio's static server running.
// PORTFOLIO_TEST_URL can target a deployed Work page as well as local preview.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=process.env.PORTFOLIO_TEST_URL||'http://127.0.0.1:8003/research.html';
const visibleCards='.work-card:visible';

async function expectSelection(page,type,subtype,count){
  await page.waitForFunction(()=>!document.querySelector('.work-filter-bar').hidden);
  assert.equal(await page.locator(visibleCards).count(),count);
  assert.deepEqual(await page.locator('[data-filter-type][aria-pressed="true"]').evaluateAll(buttons=>buttons.map(button=>button.dataset.filterType)),[type]);
  assert.deepEqual(await page.locator('[data-filter-subtype][aria-pressed="true"]').evaluateAll(buttons=>buttons.map(button=>button.dataset.filterSubtype)),[subtype]);
  assert.equal(await page.locator('[data-filter-status]').textContent(),`Showing ${count} of 9`);
  assert.equal(await page.locator('[data-no-results]').isVisible(),count===0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
}
const hrefs=page=>page.locator(`${visibleCards} h2 a`).evaluateAll(links=>links.map(link=>link.getAttribute('href')));

(async()=>{
  const browser=await chromium.launch({channel:process.env.PORTFOLIO_BROWSER||'msedge',headless:true});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const button=name=>page.locator('.work-filters').getByRole('button',{name,exact:true});
    for(const width of [1440,820,390,320]){
      await page.setViewportSize({width,height:900});
      await page.goto(url);
      await expectSelection(page,'all','all',9);
      const alignment=await page.locator(visibleCards).evaluateAll(cards=>cards.map(card=>card.querySelector('h2').getBoundingClientRect().left-document.querySelector('h1').getBoundingClientRect().left));
      alignment.forEach(offset=>assert.ok(Math.abs(offset)<1,'Titles align with the content edge'));
      const buttons=await page.locator('.work-filters button').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().toJSON()));
      buttons.forEach(box=>{
        assert.ok(box.height>=44,'44px minimum tap target');
        assert.ok(box.left>=0&&box.right<=width,'No clipped filter controls');
      });
      const cssErrors=await page.evaluate(()=>{
        const errors=[];
        function check(rules){
          for(const rule of rules){
            if(rule.cssRules)check(rule.cssRules);
            // @font-face descriptors are not properties, so CSS.supports rejects them.
            if(rule.style&&!(rule instanceof CSSFontFaceRule))for(const property of rule.style){
              // Variable-containing shorthands expose empty derived longhands.
              const value=rule.style.getPropertyValue(property);
              if(value&&!property.startsWith('--')&&!CSS.supports(property,value))errors.push(property);
            }
          }
        }
        for(const sheet of document.styleSheets)check(sheet.cssRules);
        return errors;
      });
      assert.deepEqual(cssErrors,[],'All parsed CSS declarations supported');

      await button('Research').focus();
      await button('Research').press('Enter');
      await expectSelection(page,'research','all',3);
      assert.equal(await button('Research').evaluate(node=>node.matches(':focus-visible')&&getComputedStyle(node).outlineStyle!=='none'),true,'Visible keyboard focus');
      await button('Research').press('Tab');
      assert.equal(await button('Everyone').evaluate(node=>node===document.activeElement),true);
      await button('Solo').press('Space');
      await expectSelection(page,'research','personal',1);
      assert.deepEqual(await hrefs(page),['work-government-spending-human-capital.html']);
      await button('Collaborations').click();
      await expectSelection(page,'research','collaboration',2);
      assert.deepEqual(await hrefs(page),['work-ecowas-free-movement.html','work-public-debt-composition.html']);
      // The two groups are independent: changing the type keeps the ownership choice.
      await button('Articles').click();
      await expectSelection(page,'article','collaboration',1);
      assert.deepEqual(await hrefs(page),['work-monetary-policy-sme-loans.html']);
      await button('Solo').click();
      await expectSelection(page,'article','personal',5);
      await button('All').click();
      await expectSelection(page,'all','personal',6);
      await button('Everyone').click();
      await expectSelection(page,'all','all',9);
      await button('Research').click();
      await page.reload();
      await expectSelection(page,'all','all',9);

      await page.evaluate(()=>scrollTo({top:1200,behavior:'instant'}));
      const sticky=await page.evaluate(()=>({bar:document.querySelector('.work-filter-bar').getBoundingClientRect().top,header:document.querySelector('.site-header').getBoundingClientRect().bottom}));
      if(width>760)assert.ok(Math.abs(sticky.bar-sticky.header)<2,'Filters stay below the navigation');
      else assert.ok(sticky.bar<0,'Filters scroll away on phones to leave room for the list');
      console.log(`PASS ${width}px: nine works by default, independent filters, keyboard, reload, tap targets, no overflow`);
    }
    for(const [query,type,count] of [['article','article',6],['research','research',3],['unknown','all',9]]){
      await page.goto(new URL('?type='+query,url).href);
      await expectSelection(page,type,'all',count);
    }
    await page.evaluate(()=>document.querySelectorAll('.work-card[data-work-subtype="personal"][data-work-type="research"]').forEach(card=>{card.dataset.workSubtype='none';}));
    await button('Research').click();
    await button('Solo').click();
    await expectSelection(page,'research','personal',0);
    assert.deepEqual(errors,[],'No JavaScript errors');
    console.log('PASS links by type, unknown type and the empty-result message');

    for(const javaScriptEnabled of [false,true]){
      const context=await browser.newContext({javaScriptEnabled,viewport:{width:390,height:900}});
      const fallback=await context.newPage();
      if(javaScriptEnabled)await fallback.route('**/assets/site.js',route=>route.abort());
      await fallback.goto(url);
      assert.equal(await fallback.locator(visibleCards).count(),9);
      assert.equal(await fallback.locator('.work-filter-bar').isVisible(),false);
      await context.close();
    }
    console.log('PASS JavaScript disabled or failed: all nine works visible, controls hidden');
  }finally{
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
