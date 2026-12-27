// Run with Playwright available and a static portfolio server running.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const greeting='https://wa.me/2347025031893?text=Hello%20Treasure%2C%20I%20found%20your%20portfolio%20and%20I%20have%20a%20research%20enquiry.';
const base=process.env.PORTFOLIO_TEST_URL||'http://127.0.0.1:8003/';

(async()=>{
  const browser=await chromium.launch({channel:process.env.PORTFOLIO_BROWSER||'msedge',headless:true});
  try{
    const page=await browser.newPage();
    for(const width of [1440,820,390]){
      await page.setViewportSize({width,height:900});
      for(const file of ['index.html','research.html']){
        await page.goto(new URL(file,base).href,{waitUntil:'domcontentloaded'});
        assert.equal(await page.locator('.contact-strip').getByRole('link',{name:'Contact me'}).getAttribute('href'),'get-in-touch.html');
        assert.deepEqual(await page.locator('.footer-links a').evaluateAll(links=>links.map(link=>link.getAttribute('href'))),['mailto:talelume@gmail.com','tel:+2347025031893']);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false);
      }
      await page.goto(new URL('get-in-touch.html',base).href,{waitUntil:'domcontentloaded'});
      assert.equal(await page.locator('a[href="https://formsubmit.co/privacy.pdf"]').count(),0);
      assert.ok(!(await page.locator('[data-contact-form]').textContent()).includes('Submitting shares'));
      assert.deepEqual(await page.locator('.contact-line').evaluateAll(links=>links.map(link=>link.getAttribute('href'))),['mailto:talelume@gmail.com',greeting,'tel:+2347025031893']);
      const options=await page.locator('select[name="projectType"] option').allTextContents();
      assert.deepEqual(options,['Full research collaboration','Econometric analysis','Literature review and research design','Full paper request','Other enquiry']);
      assert.ok(options.every(option=>!/dashboard/i.test(option)));
      await page.locator('select[name="projectType"]').selectOption({label:'Econometric analysis'});
      assert.equal(await page.locator('select[name="projectType"]').inputValue(),'Econometric analysis');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false);
      console.log(`PASS ${width}px: contact link and details present; form options work; no overflow`);
    }
    assert.match(await page.locator('[name="access_key"]').getAttribute('value'),/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,'A real Web3Forms key is set');
    const form=page.locator('[data-contact-form]');
    const status=page.locator('[data-form-status]');
    const button=form.locator('[type="submit"]');
    const endpoint='https://api.web3forms.com/submit';
    const chat=form.getByRole('link',{name:'Send on WhatsApp'});
    const chatText=async()=>{
      const link=new URL(await chat.getAttribute('href'));
      assert.equal(link.origin+link.pathname,'https://wa.me/2347025031893');
      return link.searchParams.get('text');
    };
    assert.equal(await chatText(),new URL(greeting).searchParams.get('text'),'Empty form uses the greeting');
    await form.locator('[name="name"]').fill('Ada & Co');
    await form.locator('[name="projectType"]').selectOption('Econometric analysis');
    await form.locator('[name="message"]').fill('100% of #1\nsecond line');
    assert.equal(await chatText(),'Hello Treasure, my name is Ada & Co.\n\nI need: Econometric analysis\n\n100% of #1\nsecond line');
    await form.evaluate(element=>element.reset());
    await page.waitForFunction(()=>document.querySelector('[data-whatsapp]').href.includes('found%20your%20portfolio'));
    for(const slug of ['electricity-reliability-small-firms','food-prices-household-nutrition','graduate-qualification-mismatch','minimum-wage-employment-informality','generative-ai-graduate-jobs']){
      await page.goto(new URL(`article-${slug}.html`,base).href,{waitUntil:'domcontentloaded'});
      const paper=await page.locator('.paper-request cite').textContent();
      await page.locator('.paper-request').getByRole('link',{name:'Request full paper'}).click();
      await page.waitForURL('**/get-in-touch.html?paper='+slug);
      assert.equal(await form.locator('[name="projectType"]').inputValue(),'Full paper request');
      assert.equal(await form.locator('[name="message"]').inputValue(),`Please send me the full paper: “${paper}”`);
      assert.ok((await chatText()).endsWith(`I need: Full paper request\n\nPlease send me the full paper: “${paper}”`));
    }
    for(const query of ['?paper=unknown','?paper=constructor','']){
      await page.goto(new URL('get-in-touch.html'+query,base).href,{waitUntil:'domcontentloaded'});
      assert.equal(await form.locator('[name="message"]').inputValue(),'','Only known papers fill the form');
    }
    console.log('PASS paper requests fill the form and WhatsApp message for all five articles');
    let requests=0;
    let mode='success';
    let release;
    await page.route(endpoint,async route=>{
      requests++;
      const body=route.request().postData();
      assert.ok(body.includes('Portfolio enquiry: Econometric analysis'));
      assert.ok(body.includes('Research test details'));
      assert.ok(body.includes('name="access_key"'));
      assert.ok(!body.includes('name="redirect"'),'Script submissions never redirect');
      if(mode==='pending')await new Promise(resolve=>{release=resolve;});
      if(mode==='network')return route.abort();
      if(mode==='invalid')return route.fulfill({status:200,body:'not JSON'});
      const failure=mode==='failure';
      await route.fulfill({status:failure?500:200,contentType:'application/json',body:JSON.stringify({success:mode==='success'||mode==='pending',message:'Test response'})});
    });
    const url=page.url();
    const fill=async()=>{
      await form.locator('[name="name"]').fill('Portfolio test');
      await form.locator('[name="email"]').fill('visitor@example.com');
      await form.locator('[name="message"]').fill('Research test details');
      await form.locator('[name="projectType"]').selectOption('Econometric analysis');
    };
    await button.click();
    assert.equal(requests,0,'Empty fields do not submit');
    await fill();
    await form.locator('[name="email"]').fill('invalid');
    await button.click();
    assert.equal(requests,0,'Invalid email does not submit');
    await fill();
    await form.locator('[name="message"]').fill('   ');
    await button.click();
    assert.equal(requests,0,'Whitespace-only details do not submit');
    await fill();
    mode='pending';
    await button.click();
    await page.waitForFunction(()=>document.querySelector('[data-contact-form]').getAttribute('aria-busy')==='true');
    assert.equal(await button.isDisabled(),true);
    const before=requests;
    await form.evaluate(element=>element.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
    assert.equal(requests,before,'Concurrent submissions ignored');
    while(!release)await new Promise(resolve=>setTimeout(resolve,20));
    release();
    await page.waitForFunction(()=>document.querySelector('[data-form-status]').dataset.state==='success');
    assert.equal(page.url(),url,'No navigation or email app handoff');
    assert.equal(await form.locator('[name="message"]').inputValue(),'');
    for(const scenario of ['failure','network','invalid','rejected']){
      mode=scenario;
      await fill();
      await button.click();
      await page.waitForFunction(()=>document.querySelector('[data-form-status]').dataset.state==='error');
      assert.equal(await form.locator('[name="message"]').inputValue(),'Research test details');
      assert.equal(await button.isEnabled(),true);
      assert.equal(page.url(),url);
    }
    // Shorten only the controller timeout in this test; do not wait 20 seconds.
    await page.evaluate(()=>{
      const original=window.setTimeout;
      window.setTimeout=(callback,delay,...args)=>original(callback,delay===20000?50:delay,...args);
      window.fetch=(_url,options)=>new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError'))));
    });
    await fill();
    await button.click();
    await page.waitForFunction(()=>document.querySelector('[data-form-status]').dataset.state==='error');
    assert.match(await status.textContent(),/could not be confirmed in time/);
    assert.equal(await form.locator('[name="message"]').inputValue(),'Research test details');
    const noJs=await browser.newContext({javaScriptEnabled:false});
    const fallback=await noJs.newPage();
    await fallback.goto(new URL('get-in-touch.html',base).href,{waitUntil:'domcontentloaded'});
    assert.equal(await fallback.locator('form').getAttribute('method'),'POST');
    assert.equal(await fallback.locator('[data-whatsapp]').getAttribute('href'),greeting);
    assert.equal(await fallback.locator('form').getAttribute('action'),'https://api.web3forms.com/submit');
    const redirect=await fallback.locator('[name="redirect"]').getAttribute('value');
    assert.equal(redirect,await fallback.locator('link[rel="canonical"]').getAttribute('href')+'#sent');
    assert.equal(await fallback.locator('#sent').isVisible(),false);
    await fallback.goto(new URL('get-in-touch.html#sent',base).href);
    assert.equal(await fallback.locator('#sent').isVisible(),true,'Confirmation without JavaScript');
    await noJs.close();
    console.log('PASS WhatsApp message and direct delivery UI: validation, pending/duplicate guard, success/reset, error retention, rejection, timeout, no navigation, no-JS POST');
  }finally{
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
