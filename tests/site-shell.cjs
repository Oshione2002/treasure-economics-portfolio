// Buildless checks for what every page shares: navigation, metadata and assets.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const site='https://oshione2002.github.io/treasure-economics-portfolio/';
const redirects=['project.html','data-econometrics.html','research-writing.html'];
const pages=fs.readdirSync(root).filter(file=>file.endsWith('.html'));
assert.equal(pages.length,16);
const titles=new Set();
for(const page of pages){
  const html=fs.readFileSync(path.join(root,page),'utf8');
  for(const [,ref] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
    if(ref.startsWith('#')||/^(?:https?:|mailto:|tel:)/.test(ref))continue;
    assert.ok(fs.existsSync(path.join(root,ref.split(/[?#]/)[0])),page+' links to a missing file: '+ref);
  }
  if(redirects.includes(page)){
    assert.match(html,/<meta name="robots" content="noindex">|<meta http-equiv="refresh"/,page+' only forwards visitors');
    continue;
  }
  assert.equal((html.match(/<h1\b/g)||[]).length,1,page);
  const title=html.match(/<title>([^<]+)<\/title>/)[1];
  assert.ok(!titles.has(title),'Unique title: '+title);titles.add(title);
  const address=site+(page==='index.html'?'':page);
  assert.ok(html.includes(`<link rel="canonical" href="${address}">`),page);
  assert.ok(html.includes(`<meta property="og:url" content="${address}">`),page);
  assert.ok(html.includes(`<meta property="og:image" content="${site}assets/social-preview.png">`),page);
  const description=html.match(/<meta name="description" content="([^"]+)">/)[1];
  assert.ok(html.includes(`<meta property="og:description" content="${description}">`),page);
  const nav=html.match(/<nav class="nav-links"[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...nav.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map(match=>match[1]),['Work','About','Contact','CV (PDF)'],page);
  assert.doesNotMatch(html,/menu-toggle/,'Navigation is always visible');
}
const preview=fs.readFileSync(path.join(root,'assets/social-preview.png'));
assert.equal(preview.readUInt32BE(16),1200);assert.equal(preview.readUInt32BE(20),630);
const css=fs.readFileSync(path.join(root,'assets/styles.css'),'utf8');
for(const [,file] of css.matchAll(/url\("([^"]+)"\)/g))assert.ok(fs.existsSync(path.join(root,'assets',file)),'Font exists: '+file);
console.log('PASS 16 routes: local links, unique titles, sharing metadata, one navigation, social image and self-hosted fonts');
