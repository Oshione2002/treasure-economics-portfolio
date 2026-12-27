// Buildless tests for theme behavior. These do not replace visual browser QA.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'assets/theme.js'),'utf8');
const css=fs.readFileSync(path.join(root,'assets/theme.css'),'utf8');
const key='treasure-colour-theme';
class Element{
  constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.attributes={};this.listeners={};}
  setAttribute(name,value){this.attributes[name]=value;}
  appendChild(element){this.children.push(element);return element;}
  append(...elements){this.children.push(...elements);}
  replaceChildren(...elements){this.children=[...elements];}
  addEventListener(name,fn){this.listeners[name]=fn;}
  querySelector(selector){
    if(selector!=='[data-theme-toggle]')return null;
    for(const child of this.children){if(Object.hasOwn(child.attributes,'data-theme-toggle'))return child;const nested=child.querySelector(selector);if(nested)return nested;}
    return null;
  }
}
function environment({stored=null,osDark=false,blocked=false,nav=true,loading=true,legacyMedia=false,noMedia=false}={}){
  const html=new Element('html'),navigation=new Element('nav');
  const documentListeners={},windowListeners={},mediaListeners={};
  const writes=[];
  let item=stored;
  const media={matches:osDark};
  media[legacyMedia?'addListener':'addEventListener']=legacyMedia?fn=>{mediaListeners.change=fn}:(event,fn)=>{mediaListeners[event]=fn};
  const document={documentElement:html,readyState:loading?'loading':'complete',
    querySelector(selector){assert.equal(selector,'.site-header .nav-links');return nav?navigation:null;},
    querySelectorAll(){return navigation.querySelector('[data-theme-toggle]')?[navigation.querySelector('[data-theme-toggle]')]:[];},
    createElement(tag){return new Element(tag);},
    createElementNS(ns,tag){assert.equal(ns,'http://www.w3.org/2000/svg');return new Element(tag);},
    addEventListener(event,fn){documentListeners[event]=fn;},
  };
  const window={
    addEventListener(event,fn){windowListeners[event]=fn;},
    localStorage:{getItem(){if(blocked)throw Error('blocked');return item},setItem(k,value){if(blocked)throw Error('blocked');assert.equal(k,key);item=value;writes.push(value)}},
  };
  if(!noMedia)window.matchMedia=query=>{assert.equal(query,'(prefers-color-scheme: dark)');return media;};
  vm.runInNewContext(source,{document,window});
  return {html,navigation,documentListeners,windowListeners,writes,
    load(){documentListeners.DOMContentLoaded?.();},
    toggle(){return navigation.querySelector('[data-theme-toggle]');},
    choose(value){for(let i=0;i<3&&this.toggle().dataset.themeMode!==value;i++)this.toggle().listeners.click();assert.equal(this.toggle().dataset.themeMode,value);},
    os(value){media.matches=value;mediaListeners.change?.();},
    storage(value,eventKey=key){windowListeners.storage({key:eventKey,newValue:value});},
    changeStored(value){item=value;},
  };
}
for(const [stored,osDark,expected] of [[null,false,'light'],[null,true,'dark'],['light',true,'light'],['dark',false,'dark'],['invalid',true,'dark']]){
  const e=environment({stored,osDark});
  assert.equal(e.html.dataset.theme,expected,'Resolve before DOM initialization');
  assert.equal(e.html.style.colorScheme,expected);assert.equal(e.navigation.children.length,0);
  e.load();const button=e.toggle();assert.ok(button);
  assert.equal(button.tag,'button');assert.equal(button.type,'button');
  assert.match(button.attributes['aria-label'],/^Colour theme: .+\. Switch to (?:Light|Dark|System)\.$/);
  assert.equal(button.attributes.title,button.attributes['aria-label']);assert.equal(button.children.length,1);
  assert.equal(button.children[0].tag,'svg');assert.equal(button.children[0].attributes['aria-hidden'],'true');
  assert.equal(button.textContent,undefined,'No visible text label');
  e.load();assert.equal(e.navigation.children.length,1,'No duplicate control');
}
const normal=environment();normal.load();
const cycleButton=normal.toggle();
assert.equal(cycleButton.dataset.themeMode,'system');
assert.equal(cycleButton.children[0].children[0].tag,'rect','Monitor icon');
cycleButton.listeners.click();assert.equal(cycleButton.dataset.themeMode,'light');assert.equal(cycleButton.children[0].children[0].tag,'circle','Sun icon');
cycleButton.listeners.click();assert.equal(cycleButton.dataset.themeMode,'dark');assert.equal(cycleButton.children[0].children[0].tag,'path','Moon icon');
cycleButton.listeners.click();assert.equal(cycleButton.dataset.themeMode,'system');
assert.equal(normal.toggle(),cycleButton,'Button is retained while icons change');normal.writes.length=0;
normal.os(true);assert.equal(normal.html.dataset.theme,'dark');
normal.choose('light');assert.equal(normal.html.dataset.theme,'light');assert.deepEqual(normal.writes,['light']);
normal.os(false);normal.os(true);assert.equal(normal.html.dataset.theme,'light','Explicit preference overrides OS');
normal.choose('dark');assert.equal(normal.html.dataset.theme,'dark');
normal.choose('system');normal.os(false);assert.equal(normal.html.dataset.theme,'light');
normal.storage('dark');assert.equal(normal.html.dataset.theme,'dark');assert.equal(normal.toggle().dataset.themeMode,'dark');
normal.storage('light','unrelated');assert.equal(normal.html.dataset.theme,'dark');
normal.storage(null);assert.equal(normal.html.dataset.themePreference,'system');assert.equal(normal.toggle().dataset.themeMode,'system');
assert.match(normal.toggle().attributes['aria-label'],/System \(Light\)/);
normal.storage('invalid');assert.equal(normal.html.dataset.themePreference,'system');
normal.changeStored('dark');normal.windowListeners.pageshow({persisted:true});assert.equal(normal.html.dataset.theme,'dark');
const denied=environment({blocked:true,osDark:true});denied.load();denied.choose('light');assert.equal(denied.html.dataset.theme,'light');assert.equal(denied.writes.length,0);
denied.os(false);denied.os(true);assert.equal(denied.html.dataset.theme,'light');
denied.windowListeners.pageshow({persisted:true});assert.equal(denied.html.dataset.theme,'light');
const old=environment({legacyMedia:true});old.os(true);assert.equal(old.html.dataset.theme,'dark');
assert.equal(environment({noMedia:true,loading:false}).html.dataset.theme,'light');
const redirect=environment({nav:false,osDark:true});redirect.load();assert.equal(redirect.html.dataset.theme,'dark');
console.log('PASS icon-only Monitor/Sun/Moon cycle, retained native button, labels/tooltips, early apply, persistence, OS changes, cross-tab sync and blocked-storage fallbacks');
const pages=fs.readdirSync(root).filter(file=>file.endsWith('.html'));
assert.equal(pages.length,16);
for(const page of pages){
  const html=fs.readFileSync(path.join(root,page),'utf8');
  assert.equal((html.match(/href="assets\/theme\.css"/g)||[]).length,1,page);
  assert.equal((html.match(/src="assets\/theme\.js"/g)||[]).length,1,page);
  assert.ok(html.indexOf('assets/theme.js')<html.indexOf('</head>'),page);
  const script=html.match(/<script[^>]*src="assets\/theme\.js"[^>]*>/)[0];
  assert.doesNotMatch(script,/\b(?:async|defer)\b/,'No wrong-theme flash');
  assert.ok(html.lastIndexOf('<link rel="stylesheet"')===html.lastIndexOf('<link rel="stylesheet" href="assets/theme.css"'),page);
}
assert.doesNotMatch(css,/(?:^|[;{\s])filter\s*:|mix-blend-mode\s*:/,'Never invert chart or portrait pixels');
assert.doesNotMatch(source,/data-theme-select|createElement\('(?:label|select|option)'\)/);
const styles=fs.readFileSync(path.join(root,'assets/styles.css'),'utf8');
assert.match(styles,/\.theme-toggle\{[^}]*width:44px/);
console.log('PASS all 16 routes load the overlay last, source images are not filtered and the control keeps a 44px target');
function luminance(hex){const c=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2];}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
const tokens=block=>Object.fromEntries([...block.matchAll(/--([\w-]+):(#[0-9a-f]{3,6})\b/g)].map(([,name,value])=>[name,value.length===4?'#'+[...value.slice(1)].map(c=>c+c).join(''):value]));
const light=tokens(styles.match(/:root\{[\s\S]*?\}/)[0]);
const dark={...light,...tokens(css.match(/:root\[data-theme="dark"\]\{[\s\S]*?\}/)[0])};
for(const [mode,colours] of Object.entries({light,dark})){
  for(const [foreground,background] of [['ink','bg'],['muted','bg'],['link','bg'],['ink','panel'],['muted','panel'],['link','panel'],['band-ink','band'],['band-muted','band'],['band-ink','accent']]){
    const ratio=contrast(colours[foreground],colours[background]);
    assert.ok(ratio>=4.5,`${mode} ${foreground} on ${background}: ${ratio}`);
  }
}
console.log('PASS text contrast is at least 4.5:1 for every colour pair in light and dark');
