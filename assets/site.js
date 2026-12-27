// Papers a visitor can ask for, by the slug used in get-in-touch.html?paper=...
const fullPapers={
  'electricity-reliability-small-firms':'Beyond Access: Electricity Reliability and Small Firm Performance in Nigeria',
  'food-prices-household-nutrition':'Eating Less or Eating Differently? Household Responses to Food Price Inflation in Nigeria',
  'graduate-qualification-mismatch':'Education Without Appropriate Employment: Qualification Mismatch and Earnings Among Nigerian Graduates, 2024–2025',
  'minimum-wage-employment-informality':'Who Benefits from a Higher Minimum Wage? Employment, Hours and Informal-Sector Spillovers in Nigeria',
  'generative-ai-graduate-jobs':'Which Graduate Jobs Are Most Exposed to Generative AI?',
};

function initPaperRequest(){
  const form=document.querySelector('[data-contact-form]');
  const slug=new URLSearchParams(window.location.search).get('paper');
  if(!form||!Object.hasOwn(fullPapers,slug))return;
  form.elements.projectType.value='Full paper request';
  form.elements.message.value=`Please send me the full paper: “${fullPapers[slug]}”`;
  form.querySelector('#message-hint').textContent='You can send this as it is, or add why the paper interests you.';
}

function initContactForm(){
  const form=document.querySelector('[data-contact-form]');
  if(!form)return;
  const button=form.querySelector('[type="submit"]');
  const status=form.querySelector('[data-form-status]');
  let sending=false;
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(sending)return;
    for(const field of form.querySelectorAll('[required]')){
      field.setCustomValidity(field.value.trim()?'':'Please complete this field.');
      field.addEventListener('input',()=>field.setCustomValidity(''),{once:true});
    }
    if(!form.reportValidity())return;
    const data=new FormData(form);
    if(data.get('botcheck'))return;
    for(const key of ['name','email','message'])data.set(key,String(data.get(key)||'').trim());
    // The redirect is only for visitors without JavaScript.
    data.delete('redirect');
    data.set('subject',`Portfolio enquiry: ${data.get('projectType')}`);
    sending=true;
    button.disabled=true;
    button.textContent='Sending…';
    form.setAttribute('aria-busy','true');
    status.dataset.state='pending';
    status.textContent='Sending your enquiry…';
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),20000);
    try{
      const response=await fetch(form.action,{
        method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal,
      });
      const result=await response.json();
      if(!response.ok)throw new Error('Submission rejected');
      if(result.success!==true)throw new Error('Submission rejected');
      status.dataset.state='success';
      status.textContent='Your enquiry has been submitted. Thank you. I will reply by email.';
      form.reset();
    }catch(error){
      status.dataset.state='error';
      status.textContent=error.name==='AbortError'
        ?'Delivery could not be confirmed in time. Your details are still here. Please contact Treasure directly before resending to avoid a duplicate.'
        :'Your enquiry could not be submitted. Your details are still here. Please try again or contact Treasure directly.';
    }finally{
      clearTimeout(timeout);
      sending=false;
      button.disabled=false;
      button.textContent='Send enquiry';
      form.removeAttribute('aria-busy');
    }
  });
}

function initWhatsApp(){
  const form=document.querySelector('[data-contact-form]');
  const link=form?.querySelector('[data-whatsapp]');
  if(!link)return;
  const start=new URL(link.href);
  const greeting=start.searchParams.get('text');
  // Fill the chat from whatever has been typed; an empty form keeps the greeting.
  const update=()=>{
    const data=new FormData(form);
    const name=String(data.get('name')||'').trim();
    const message=String(data.get('message')||'').trim();
    const lines=[name?`Hello Treasure, my name is ${name}.`:greeting];
    if(message)lines.push(`I need: ${data.get('projectType')}`,message.slice(0,2000));
    link.href=`${start.origin}${start.pathname}?text=${encodeURIComponent(lines.join('\n\n'))}`;
  };
  form.addEventListener('input',update);
  form.addEventListener('reset',()=>setTimeout(update));
  update();
}

function initWorkFilters(){
  const bar=document.querySelector('.work-filter-bar');
  const list=document.querySelector('#work-results');
  if(!bar||!list)return;
  const cards=Array.from(list.querySelectorAll('.work-card'));
  const types=Array.from(bar.querySelectorAll('[data-filter-type]'));
  const subtypes=Array.from(bar.querySelectorAll('[data-filter-subtype]'));
  const status=bar.querySelector('[data-filter-status]');
  const empty=list.querySelector('[data-no-results]');
  // Links such as research.html?type=article open on that type.
  const requested=new URLSearchParams(window.location.search).get('type');
  let type=types.some(button=>button.dataset.filterType===requested)?requested:'all';
  let subtype='all';

  function apply(){
    let count=0;
    cards.forEach(card=>{
      const matches=(type==='all'||card.dataset.workType===type)&&(subtype==='all'||card.dataset.workSubtype===subtype);
      card.hidden=!matches;
      if(matches)count++;
    });
    types.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filterType===type)));
    subtypes.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filterSubtype===subtype)));
    status.textContent=`Showing ${count} of ${cards.length}`;
    empty.hidden=count>0;
  }

  types.forEach(button=>button.addEventListener('click',()=>{type=button.dataset.filterType;apply();}));
  subtypes.forEach(button=>button.addEventListener('click',()=>{subtype=button.dataset.filterSubtype;apply();}));
  apply();
  // Reveal controls only once filtering is ready.
  bar.hidden=false;
}

document.addEventListener('DOMContentLoaded',()=>{
  initContactForm();
  // Before WhatsApp, so the chat message includes the paper.
  initPaperRequest();
  initWhatsApp();
  initWorkFilters();
});
