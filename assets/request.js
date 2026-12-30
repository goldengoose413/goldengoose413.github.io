(()=>{
 const form=document.querySelector('form[data-service]');
 if(!form)return;
 const msg=form.querySelector('[role=status]'), btn=form.querySelector('button'),service=form.dataset.service;
 const q=new URLSearchParams(location.search);
 if(service==='rides'){
  const riders=Number(q.get('riders'));
  if([1,2].includes(riders))form.elements.riders.value=riders;
  const note=[q.get('ride'),q.get('vibe'),q.get('appearance')==='1'?'Golden Goose Special Appearance (+$25 per ride)':null].filter(Boolean).join(' · ');
  if(note)form.elements.notes.value=note.slice(0,150);
 }
 const booked=['rides','tabletracks'].includes(service)&&Date.now()<Date.parse('2027-03-20T00:00:00-04:00');
 if(!booked)document.querySelectorAll('[data-season]').forEach(el=>el.textContent='Send your request and we’ll follow up about availability.');
 const date=form.querySelector('[type=date]');
 if(date)date.min=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 let id=crypto.randomUUID();
 form.addEventListener('input',()=>{if(!btn.disabled)id=crypto.randomUUID()});
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();if(btn.disabled)return;
  const values=new FormData(form);
  const details=Array.from(form.querySelectorAll('[data-caption]')).map(el=>el.value.trim()?el.dataset.caption+' — '+el.value.trim():'').filter(Boolean).join('\n');
  const body=new URLSearchParams({requestId:id,service,details});
  for(const key of ['name','phone','email','date','website'])body.set(key,String(values.get(key)||'').trim());
  btn.disabled=true;msg.textContent='Saving your request…';
  try{
   const response=await fetch(form.action,{method:'POST',body,signal:AbortSignal.timeout(25000)});
   const result=await response.json();
   if(!response.ok||!result.saved){msg.textContent=result.error||'Please check your information and try again.';btn.disabled=false;return}
   const done=document.createElement('div');
   done.className='receipt';done.tabIndex=-1;done.setAttribute('role','status');
   const title=document.createElement('h3');title.textContent='Request received';
   const text=document.createElement('p');text.textContent=service==='receptionist'?'We’ll contact you to set up your free trial. Your trial hasn’t started and no payment has been taken.':
    service==='snacks'?'Thanks for asking about Next Up Snack Co. Ordering is coming soon. No order has been placed.':
    (booked?'We’re fully booked until spring 2027. ':'')+'We’ll follow up about availability. No booking or payment has been made.';
   const ref=document.createElement('p');ref.textContent='Reference '+result.reference+(result.emailed?' · Check your email for a copy.':' · Please keep this reference. Email delivery is unconfirmed.');
   done.append(title,text,ref);form.replaceWith(done);done.focus();
  }catch{btn.disabled=false;msg.textContent='We couldn’t confirm receipt. Please retry or email inboxhandledai@gmail.com.'}
 });
})();
