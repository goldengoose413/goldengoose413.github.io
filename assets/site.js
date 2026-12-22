'use strict';
(() => {
  const root = document.getElementById('root');
  const embedded = typeof screens !== 'undefined';
  const review = document.body.dataset.mode !== 'live';
  const redirects = { live:'services', games:'games', music:'music', kids:'families#kids', follow:'follow', next:'home#soon', play:'games' };
  function closeMenu() {
    const toggle = document.querySelector('#menu');
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','Open menu');
    document.querySelector('.top').classList.remove('expanded');
  }
  function mount() {
    const date = root.querySelector('input[type=date]');
    if (date) {
      const today = new Date();
      today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
      date.min = today.toISOString().slice(0,10);
    }
    const filters = root.querySelector('.genres');
    if (filters) filters.hidden=false;
    if (!review && new URLSearchParams(location.search).get('booked')==='1') {
      const msg = root.querySelector('.reserve [role=status]');
      if (msg) msg.textContent='Thanks for your request. Look for a follow-up by email to confirm your date.';
    }
    for(const form of root.querySelectorAll('form[data-kind]')){
      if (review) {
        const note = form.querySelector('[role=status]');
        note.textContent = 'Preview only. Nothing will be sent or saved.';
      }
    }
  }
  function render() {
    let hash = location.hash.slice(1);
    if (!embedded) {
      if (document.body.dataset.page==='home' && Object.hasOwn(redirects,hash)) {
        const [dest,id]=redirects[hash].split('#');
        if (dest==='home') location.replace('#'+id);
        else location.replace(dest+'/'+(review?'index.html':'')+(id?'#'+id:''));
        return;
      }
      mount();
      return;
    }
    if (Object.hasOwn(redirects,hash)) hash='/'+redirects[hash].replace('#','/');
    let [,route,anchor] = hash.split('/');
    if(!Object.hasOwn(screens,route)) route='home';
    const [title,markup] = screens[route];
    document.title=title.replaceAll('&amp;','&');
    document.body.dataset.page=route;
    const parsed=document.createElement('template');
    parsed.innerHTML=markup;
    for(const el of parsed.content.querySelectorAll('[data-src],[data-srcset]')){
      const attr=el.hasAttribute('data-src')?'src':'srcset';
      el.setAttribute(attr,mediaFiles[el.getAttribute('data-'+attr)]);
    }
    root.replaceChildren(parsed.content);
    mount();
    document.getElementById('main').focus({preventScroll:true});
    if (anchor && document.getElementById(anchor)) document.getElementById(anchor).scrollIntoView();
    else window.scrollTo(0,0);
  }
  document.documentElement.classList.add('js');
  render();
  window.addEventListener('hashchange',()=>{if(embedded || (document.body.dataset.page==='home' && Object.hasOwn(redirects,location.hash.slice(1)))) render()});
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape' && document.querySelector('.expanded')){
      closeMenu();
      document.getElementById('menu').focus();
    }
  });
  document.addEventListener('focusin',e=>{ if(!e.target.closest('.top') && document.querySelector('.expanded')) closeMenu(); });
  root.addEventListener('click',e=>{
    const btn=e.target.closest('#menu');
    if (btn) {
      if (btn.getAttribute('aria-expanded')==='true') closeMenu();
      else {
        btn.setAttribute('aria-expanded','true');
        btn.setAttribute('aria-label','Close menu');
        document.querySelector('.top').classList.add('expanded');
        document.querySelector('#navigation a').focus({preventScroll:true});
      }
      return;
    }
    if (document.querySelector('.expanded') && (!e.target.closest('.top')||e.target.closest('a'))) closeMenu();
    const filter=e.target.closest('.genres button');
    if(filter){
      for (const chip of root.querySelectorAll('.genres button')) chip.setAttribute('aria-pressed',String(chip===filter));
      let count=0;
      for(const g of root.querySelectorAll('[data-genre]')){
        g.hidden=filter.textContent!=='All games' && filter.textContent!==g.dataset.genre;
        if(!g.hidden)count++;
      }
      document.querySelector('#gamecount').textContent=count+(count===1?' game':' games')+' shown';
    }
    const dest=e.target.closest('a');
    if (embedded && dest && dest.hash===location.hash && !dest.target){e.preventDefault();render();}
  });
  root.addEventListener('submit',async e=>{
    const form=e.target, msg=form.querySelector('[role=status]');
    if(review){
      e.preventDefault();
      msg.textContent=form.dataset.kind==='booking'?'Preview checked. No booking request was sent.':'Email format checked. Preview only, no address saved.';
      return;
    }
    if(form.dataset.kind!=='signup') return;
    e.preventDefault();
    const send=form.querySelector('button');
    send.disabled=true;
    msg.textContent='Joining…';
    try {
      const response=await fetch(form.action,{method:'POST',body:new URLSearchParams(new FormData(form)),headers:{Accept:'application/json'},signal:AbortSignal.timeout(14000)});
      if(!response.ok || (await response.json()).accepted!==true)throw new Error();
      msg.textContent='You’re on the list. Thanks for joining!';
      form.reset();
    }catch{
      msg.textContent='We couldn’t confirm your signup. ';
      const retry=document.createElement('a');
      retry.href='https://golden-goose-413.circusofhorrors.chatgpt.site/#signup';
      retry.textContent='Try the signup page';
      retry.style.textDecoration='underline';
      msg.append(retry);
    }finally{send.disabled=false;}
  });
})();
