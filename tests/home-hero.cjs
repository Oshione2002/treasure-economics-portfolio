// Checks the homepage against the paper it quotes, then its layout.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const home=read('index.html');
const wage=read('article-minimum-wage-employment-informality.html');
const points=html=>[...html.matchAll(/<title>(Q\d) (\d{4}): ([\d.]+)%<\/title>/g)].map(([,quarter,year,value])=>[year+quarter,value+'%']);
// Table 1 of the full minimum-wage paper: share of monthly-paid employees below ₦70,000.
const table=Object.entries({'2022Q4':'72.9%','2023Q1':'66.1%','2023Q2':'64.5%','2023Q3':'60.5%','2024Q1':'61.9%','2024Q2':'60.1%','2024Q3':'55.1%','2024Q4':'52.9%','2025Q1':'48.5%','2025Q2':'45.0%'});
assert.equal(table.length,10);
assert.deepEqual(points(home),table,'Homepage chart matches Table 1 of the full wage paper');
assert.deepEqual(points(wage),table,'Figure 1 matches Table 1 of the full wage paper');
assert.match(home,/No survey data for Q4 2023/);
assert.match(wage,/href="assets\/articles\/minimum-wage-employment-informality\/figure-1\.png"/,'Original chart stays available');
const url=new URL('index.html',process.env.PORTFOLIO_TEST_URL||'http://127.0.0.1:8003/').href;
(async()=>{
  const browser=await chromium.launch({channel:process.env.PORTFOLIO_BROWSER||'msedge',headless:true});
  try{
    const page=await browser.newPage();
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    for(const width of [1440,820,390,320]){
      await page.setViewportSize({width,height:900});
      await page.goto(url);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`No overflow at ${width}px`);
      assert.equal(await page.locator('.finding').count(),4);
      assert.equal(await page.locator('.study').count(),4);
      assert.equal(await page.getByRole('link',{name:'See the work'}).getAttribute('href'),'research.html');
      for(const name of ['Work','About','Contact','CV (PDF)'])assert.equal(await page.locator('.nav-links').getByRole('link',{name,exact:true}).isVisible(),true,'Menu visible without a toggle');
      const names=await page.locator('.finding .text-link').evaluateAll(links=>links.map(link=>link.getAttribute('aria-label')));
      assert.equal(new Set(names).size,4,'Study links are distinguishable');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS homepage: chart values match the full paper, four findings, four studies, visible menu, no overflow at four widths');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
