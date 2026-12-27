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
    if(data.get('_honey'))return;
    for(const key of ['name','email','message'])data.set(key,String(data.get(key)||'').trim());
    data.set('_subject',`Portfolio enquiry: ${data.get('projectType')}`);
    sending=true;
    button.disabled=true;
    button.textContent='Sending…';
    form.setAttribute('aria-busy','true');
    status.dataset.state='pending';
    status.textContent='Sending your enquiry…';
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),20000);
    try{
      const response=await fetch(form.dataset.submitUrl,{
        method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal,
      });
      const result=await response.json();
      if(!response.ok)throw new Error('Submission rejected');
      // An activation response is not confirmation that an enquiry was emailed.
      if(/activat|confirm.*email|verify.*email/i.test(result.message||'')){
        status.dataset.state='error';
        status.textContent='Email delivery is awaiting activation. Your enquiry has not been confirmed sent. Please contact Treasure directly using the details beside this form.';
        return;
      }
      if(!(result.success===true||result.success==='true'))throw new Error('Submission rejected');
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
  initWorkFilters();
});
